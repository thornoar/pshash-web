const currentVersion = "0.1.3.0-web"

// General-purpose functions

function arr (str) {
    return str.split("")
}

function factorial (n) {
    if (n == 0) { return 1n }
    else { return BigInt(n) * factorial(n-1) }
}
function relativeFactorial (n, m) {
    if (m == 0) { return 1n }
    else { return BigInt(n - (m-1)) * relativeFactorial(n, m-1) }
}

function mapSelection (f, spr, lst, key) {
    if (lst.length == 0) { return [] }
    else {
        var a = lst[0]
        var rest = lst.slice(1)
        var s = spr(a)
        var keyDiv = key / s
        var keyMod = key % s
        var b = f(a, keyMod)
        return [b].concat(mapSelection(f, spr, rest, keyDiv))
    }
}

function composeSelectionAlt (f, spr, g, a, key) {
    var s = spr(a)
    var keyDiv = key / s
    var keyMod = key % s
    var b = f(a, keyMod)
    return g(b, keyDiv)
}

const sourceLower = Object.freeze(arr("ckapzfitqdxnwehrolmbyvsujg"))
const sourceUpper = Object.freeze(arr("RQLIANBKJYVWPTEMCZSFDOGUHX"))
const sourceSpecial = Object.freeze(arr("=!*@?$%#&-+^"))
const sourceNumbers = Object.freeze(arr("1952074386"))

const maxConfiguration = Object.freeze([[sourceLower, 26], [sourceUpper, 26], [sourceSpecial, 12], [sourceNumbers, 10]])
const longConfiguration = Object.freeze([[sourceLower, 8], [sourceUpper, 8], [sourceSpecial, 5], [sourceNumbers, 4]])
const mediumConfiguration = Object.freeze([[sourceLower, 5], [sourceUpper, 5], [sourceSpecial, 5], [sourceNumbers, 5]])
const shortConfiguration = Object.freeze([[sourceLower, 4], [sourceUpper, 4], [sourceSpecial, 4], [sourceNumbers, 4]])
const anlongConfiguration = Object.freeze([[sourceLower, 7], [sourceUpper, 7], [sourceNumbers, 7]])
const anshortConfiguration = Object.freeze([[sourceLower, 4], [sourceUpper, 4], [sourceNumbers, 4]])
const pinCodeConfiguration = Object.freeze([[sourceNumbers, 4]])
const mediumPinCodeConfiguration = Object.freeze([[sourceNumbers, 6]])
const longPinCodeConfiguration = Object.freeze([[sourceNumbers, 8]])

// Selection-generating functions

function chooseOrdered (source, key) {
    if (source[1] == 0 || source[0].length == 0) { return []; }
    else {
        var s = BigInt(source[0].length)
        var keyDiv = key / s
        var keyMod = key % s
        var curElt = source[0][keyMod]
        var nextSource = [source[0].toSpliced(Number(keyMod), 1), source[1]-1]
        return [curElt].concat(chooseOrdered(nextSource, keyDiv))
    }
}

function chooseSpread (amts) {
    return relativeFactorial(amts[0], amts[1]);
}

function mergeTwoLists (lst1, lst2, key) {
    if (lst1.length == 0) { return lst2; }
    if (lst2.length == 0) { return lst1; }
    
    function mergeTwoBoundary (m1, m2) {
        return relativeFactorial(m1 + m2, m2) / factorial(m2);
    }

    var spr1 = mergeTwoBoundary(lst1.length - 1, lst2.length)
    var spr2 = mergeTwoBoundary(lst1.length, lst2.length - 1)

    var curKey = key % (spr1 + spr2)

    if (curKey < spr1) {
        return [lst1[0]].concat(mergeTwoLists(lst1.slice(1), lst2, curKey))
    } else {
        return [lst2[0]].concat(mergeTwoLists(lst1, lst2.slice(1), curKey - spr1))
    }
}

function sum (arr) {
    function add (acc, a) {
        return acc + a
    }
    return arr.reduce(add, 0)
}

function prod (arr) {
    function mult (acc, a) {
        return acc * a
    }
    return arr.reduce(mult, 1n)
}

function mergeListsSpread (amts) {
    return factorial(sum(amts)) / prod(amts.map(factorial))
}

function mergeLists (lsts, key) {
    if (lsts.length == 0) { return [] }
    if (lsts.length == 1) { return lsts[0] }
    if (lsts.length == 2) {
        return mergeTwoLists(lsts[0], lsts[1], key)
    }

    var l = lsts[0]
    var rest = lsts.slice(1)
    var s = mergeListsSpread(rest.map((lst) => lst.length))
    var keyDiv = key / s
    var keyMod = key % s
    return mergeTwoLists(l, mergeLists(rest, keyMod), keyDiv)
}

function dropElementInfo (source) {
    return [source[0].length, source[1]]
}

function chooseSpreadAlt (source) {
    return chooseSpread(dropElementInfo(source))
}

function chooseAndMerge (config, key) {
    function f (conf, key) {
        return mapSelection(chooseOrdered, chooseSpreadAlt, conf, key)
    }
    function spr (conf) {
        return prod(conf.map((source) => chooseSpreadAlt(source)))
    }

    return composeSelectionAlt(f, spr, mergeLists, config, key)
}

// Reading keys

const pubkeyChars = Object.freeze(arr("%abcdefghijklmnopqrstuvwxyz.-/@#0123456789"))

function getPublicKey (str) {
    var res = 0n
    for (var i = 0; i < str.length; i++) {
        var ind = pubkeyChars.indexOf(str[i]);
        if (ind == -1) { throw new Error("") }
        res *= 42n
        res += BigInt(ind)
    }
    return res
}

const commonCombinations = Object.freeze([
    "ly","re","ti","li","le","te","ra","de","ri","la","ca","na","se","ta","ma","ve",
    "in","ne","ro","di","si","mi","lo","ce","ni","to","un","me","ty","mo","co","ge",
    "pe","sa","pa","po","no","ry","ga","tu","he","ci","ho","so","vi","fi","va","bi",
    "be","cu","pi","ha","da","ba","do","su","bo","hi","ke","gi","lu","en","ex","an",
    "mu","im","go","fe","wa","fa","pu","hy","al","fo","ac","vo","du","bu","as","cy",
    "ad","ru","ka","ar","gy","dy","ny","ki","fu","wi","ju","nu","sy","ab","hu","au",
    "gu","wo","py","ob","xi","at","by","ze","ky","es","my","ap","ja","em","fy","up",
    "af","or","ir","am","jo","we","za","ef","zi","xa","op","ko","el","il","oc","zo",
    "of","eu","os","je","xe","ae","ag","zy","ea","xo","er","is","ed","vy","ec","on",
    "io","ur","et","ji","xy","ig","ai","yo","vu","xu","ya","ku","om","ul","zu","yu",
    "ol","ou","um","og","ot","oa","wy","eg","ei","ep","ox","ut","ye","oe","aw","id",
    "ow","oo","oi","us","ok","qu","ah","eo","qa","it","ee","if","qi","ax","ic","od",
    "ug","ak","az","eb","ia","iz","oz","uk","aa","av","eh","ey","ib","ip","uz","wu",
    "yp","ud","yi","ay","ez","iq","uc","yb","ii","iv","ix","oh","uh","yd","yr","yt",
    "bk","cf","ch","cl","cm","cs","ct","fr","gr","hf","jr","ks","mg","ms","mt","pd",
    "pl","pm","pr","pt","rd","sq","st","tb","db","kw","br","bl","cd","cr","dr","fm",
])

function readMnemonic (str) {
    var res = 0n
    const strp = str.replace(/\s+/g, "")
    if (strp.length % 2 != 0) { throw new Error("") }
    for (var i = strp.length - 2; i >= 0; i -= 2) {
        var ind = commonCombinations.indexOf(strp.slice(i, i+2));
        if (ind == -1) { throw new Error("") }
        res *= 256n
        res += BigInt(ind)
    }

    return res
}

function isAlphabet(char) {
    return /^[a-zA-Z]$/.test(char);
}

function getSecretKey (str) {
    if (str.length == 0) {
        throw new Error("")
    }
    if (isAlphabet(str[0])) {
        return readMnemonic(str)
    } else {
        return BigInt(str)
    }
}

function determineConfiguration (str) {
    if (str == "") return longConfiguration
    if (str == "max") return maxConfiguration
    if (str == "long") return longConfiguration
    if (str == "medium") return mediumConfiguration
    if (str == "short") return shortConfiguration
    if (str == "anlong") return anlongConfiguration
    if (str == "anshort") return anshortConfiguration
    if (str == "pin") return pinCodeConfiguration
    if (str == "mediumpin") return mediumPinCodeConfiguration
    if (str == "longpin") return longPinCodeConfiguration
    return longConfiguration
}

function range (config) {
    var amts = config.map(dropElementInfo)
    return prod(amts.map(chooseSpread)) * mergeListsSpread(amts.map((lst) => lst[1]))
}
