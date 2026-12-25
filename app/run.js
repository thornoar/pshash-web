var shown = false;
var pwd = undefined;
var error = false;

function refreshOutput () {
    pwd = undefined;
    shown = false;
    document.getElementById("copymessage").textContent = "";
    document.getElementById("output").textContent = "";
    document.getElementById("showbutton").textContent = "Compute and show password";
}

function getPasswordFromHTML () {
    try {
        error = false
        var keyword = document.getElementById("configKeyword").value;
        var config = determineConfiguration(keyword);
        var rng = range(config);

        var publicKey = getPublicKey(document.getElementById("publicStr").value);
        var secretKey = getSecretKey(document.getElementById("secretStr").value);

        var patch = BigInt(document.getElementById("patch").value);
        secretKey = (secretKey + patch) % rng;

        var encryptedKey = encryptNumber(publicKey, secretKey, rng);
        return chooseAndMerge(config, encryptedKey).join("")
    } catch (e) {
        error = true
        return e.toString()
    }
}

function copyToClipboard() {
    pwd = getPasswordFromHTML();
    if (error) {
        document.getElementById("copymessage").textContent = pwd;
    } else {
        navigator.clipboard.writeText(pwd);
        document.getElementById("copymessage").textContent = "(copied)";
        pwd = undefined;
    }
}

function toggleShow() {
    if (!shown)
    {
        pwd = getPasswordFromHTML();
        document.getElementById("output").textContent = pwd;
        document.getElementById("showbutton").textContent = "Hide password";
        shown = true;
    }
    else
    {
        pwd = undefined;
        document.getElementById("output").textContent = "";
        document.getElementById("showbutton").textContent = "Compute and show password";
        shown = false;
    }
}

document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("configKeyword").addEventListener("change", refreshOutput);
    document.getElementById("publicStr").addEventListener("change", refreshOutput);
    document.getElementById("patch").addEventListener("change", refreshOutput);
    document.getElementById("secretStr").addEventListener("change", refreshOutput);
    document.getElementById("copyButton").addEventListener("click", copyToClipboard);
    document.getElementById("showButton").addEventListener("click", toggleShow);
});

