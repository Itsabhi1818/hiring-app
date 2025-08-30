const express = require('express'); 
const cors = require('cors'); 
const fs = require('fs'); 
const path = require('path'); 
const app = express(); 
const PORT = 3000; 
// Middleware 
app.use(cors()); // Allow requests from our frontend 
app.use(express.static(path.join(__dirname, '../frontend'))); // Serve static files 
// --- Data Cleaning Function --- 
// This is crucial because the data is "not particularly good" 
const cleanData = (candidates) => { 
    return candidates.map(candidate => { 
        // 1. Normalize experience_years to be a number 
        let experience = 0; 
        if (typeof candidate.experience_years === 'string') { 
            experience = parseInt(candidate.experience_years, 10) || 0; 
        } else if (typeof candidate.experience_years === 'number') { 
            experience = candidate.experience_years; 
        } 
        // 2. Normalize skills to be an array of lowercase strings for easy filtering 
        let skills = []; 
        if (typeof candidate.skills === 'string') { 
            skills = candidate.skills.toLowerCase().split(',').map(skill => skill.trim()); 
        } else if (Array.isArray(candidate.skills)) { 
            skills = candidate.skills.map(skill => skill.toLowerCase().trim()); 
        } 
        return { 
            ...candidate, 
            experience_years: experience, 
            skills: skills 
        }; 
    }); 
}; 
// API endpoint to get candidates 
app.get('/api/candidates', (req, res) => { 
    const filePath = path.join(__dirname, 'data', 'form-submissions.json'); 
    fs.readFile(filePath, 'utf8', (err, data) => { 
        if (err) { 
            console.error("Error reading the file:", err); 
            return res.status(500).send('Error reading candidate data'); 
        } 
        const jsonData = JSON.parse(data); 
        const cleanedData = cleanData(jsonData); 
        res.json(cleanedData); 
    }); 
}); 
// Serve the main HTML file 
app.get('/', (req, res) => { 
    res.sendFile(path.join(__dirname, '../frontend/index.html')); 
}); 
app.listen(PORT, () => { 
    console.log(`Server is running on http://localhost:${PORT}`); 
});