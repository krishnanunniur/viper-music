const fs = require('fs');

let text = fs.readFileSync('generate_data.js', 'utf8');

// Extract text between backticks
let match = text.match(/const rawText = `([\s\S]*?)`;/);
if (match) {
    let rawText = match[1].trim();
    
    // Attempt to fix JSON if it's missing brackets
    if (!rawText.startsWith('[')) rawText = '[' + rawText;
    if (!rawText.endsWith(']')) {
        if (rawText.endsWith('}')) rawText += ']';
        else if (rawText.endsWith(',')) rawText = rawText.slice(0, -1) + ']';
    }
    
    try {
        let data = JSON.parse(rawText);
        
        let songs = data.map((item, index) => {
            let urlParts = item.url.split('/');
            let filename = urlParts[urlParts.length - 1];
            let nameWithoutExt = filename.replace(/\.[^/.]+$/, "");
            let nameWithoutId = nameWithoutExt.replace(/_[a-z0-9]{6}$/, "");
            let title = nameWithoutId.replace(/_/g, ' ').replace(/-/g, ' ');
            title = title.replace(/\s+/g, ' ').trim();
        
            return {
                id: index + 1,
                title: title,
                url: item.url
            };
        });
        
        let fileContent = "const songs = " + JSON.stringify(songs, null, 4) + ";";
        fs.writeFileSync('C:/Users/user/Desktop/spotify/data.js', fileContent);
        console.log("Successfully generated data.js with " + songs.length + " songs.");
    } catch(e) {
        console.error("JSON Error:", e);
    }
} else {
    console.error("Could not find rawText");
}
