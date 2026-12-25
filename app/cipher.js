// Port of `encrypt_number` from src/cipher.c. Uses the blakejs `blake2b`
// function (one-shot BLAKE2b with optional 64-byte key and 64-byte output).
function getBlake2b () {
    if (typeof blake2b === "function") { return blake2b }
    if (typeof require === "function") { return require("./blakejs").blake2b }
    throw new Error("BLAKE2b implementation not loaded")
}

const CIPHER_BLOCK_BYTESIZE = 64
const CIPHER_NUM_ROUNDS = 32

// Little-endian magnitude bytes, zero-padded to 64 bytes, with the exported
// byte count stored in the last byte (mirrors export_padded in src/cipher.c).
function exportPadded (value, dst, offset) {
    var v = BigInt(value)
    var count = 0
    while (v > 0n) {
        dst[offset + count] = Number(v & 0xffn)
        v >>= 8n
        count++
    }
    for (var i = count; i < CIPHER_BLOCK_BYTESIZE; i++) {
        dst[offset + i] = 0
    }
    dst[offset + CIPHER_BLOCK_BYTESIZE - 1] = count
}

// Minimal little-endian magnitude bytes (mirrors mpz_export with order = -1).
function exportMinimal (value) {
    var v = BigInt(value)
    var out = []
    while (v > 0n) {
        out.push(Number(v & 0xffn))
        v >>= 8n
    }
    return new Uint8Array(out)
}

// BigInt from little-endian bytes (mirrors mpz_import with order = -1).
function importLittleEndian (bytes) {
    var res = 0n
    for (var i = bytes.length - 1; i >= 0; i--) {
        res = (res << 8n) | BigInt(bytes[i])
    }
    return res
}

// Integer square root (floor), matching mpz_sqrt.
function integerSqrt (n) {
    if (n < 2n) { return n }
    var x = n
    var y = (x + 1n) >> 1n
    while (y < x) {
        x = y
        y = (x + n / x) >> 1n
    }
    return x
}

function encryptNumber (m, k, range) {
    m = BigInt(m)
    k = BigInt(k)
    range = BigInt(range)

    // Both `k` and `range` must fit in at most 511 bits, as in export_padded.
    if (k >= (1n << 511n) || range >= (1n << 511n)) {
        throw new Error("ENC_KEY_TOO_BIG")
    }

    var b2b = getBlake2b()

    // The secret key is the BLAKE2b key.
    var keyBytes = new Uint8Array(CIPHER_BLOCK_BYTESIZE)
    exportPadded(k, keyBytes, 0)

    // Derive the round keys: round key i hashes the padded range followed by
    // all previously derived round keys, under the BLAKE2b key `keyBytes`.
    var msgBytes = new Uint8Array(
        CIPHER_BLOCK_BYTESIZE + CIPHER_NUM_ROUNDS * CIPHER_BLOCK_BYTESIZE
    )
    exportPadded(range, msgBytes, 0)
    var msgBytesize = CIPHER_BLOCK_BYTESIZE
    for (var i = 0; i < CIPHER_NUM_ROUNDS; i++) {
        var roundKey = b2b(msgBytes.slice(0, msgBytesize), keyBytes, CIPHER_BLOCK_BYTESIZE)
        msgBytes.set(roundKey, (i + 1) * CIPHER_BLOCK_BYTESIZE)
        msgBytesize += CIPHER_BLOCK_BYTESIZE
    }

    // Split the message into two halves of a Feistel network over a^2.
    var a = integerSqrt(range) + 1n
    var r = m / a
    var l = m % a
    var to

    // Cycle-walking: repeat the permutation until the result is in [0, range).
    // As in C, `l` and `r` carry over into the next attempt.
    do {
        for (var j = 0; j < CIPHER_NUM_ROUNDS; j++) {
            var roundKeyPtr = msgBytes.subarray(
                (j + 1) * CIPHER_BLOCK_BYTESIZE,
                (j + 2) * CIPHER_BLOCK_BYTESIZE
            )
            var prfResult = b2b(exportMinimal(r), roundKeyPtr, CIPHER_BLOCK_BYTESIZE)
            to = (importLittleEndian(prfResult) + l) % a
            var oldR = r
            l = oldR
            r = to
        }
        to = r * a + l
    } while (to >= range)

    return to
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { encryptNumber: encryptNumber }
}
