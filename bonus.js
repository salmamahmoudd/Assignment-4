function longestCommonPrefix(strs) {
    if (!strs.length) return "";
    return strs.reduce((prefix, word) => {
        while (word.indexOf(prefix) !== 0) {
            prefix = prefix.slice(0, -1); 
        }
        return prefix;
    });
}

const words = ["flower", "flow"];
console.log(longestCommonPrefix(words)); 
