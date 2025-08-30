document.addEventListener('DOMContentLoaded', () => { 
    const candidateList = document.getElementById('candidate-list'); 
    const skillFilter = document.getElementById('skill-filter'); 
    const sortBy = document.getElementById('sort-by'); 
    
    let allCandidates = []; 
 
    // Fetch candidates from our backend API 
    async function fetchCandidates() { 
        try { 
            const response = await fetch('http://localhost:3000/api/candidates'); 
            if (!response.ok) { 
                throw new Error(`HTTP error! status :${response.status}`); 
            } 
            allCandidates = await response.json(); 
            renderCandidates(allCandidates); 
        } catch (error) { 
            console.error("Failed to fetch candidates:", error); 
            candidateList.innerHTML = `<p style="color: red;">Failed to load candidate data. Is the backend server running?</p>`; 
        } 
    } 
 
    // Render candidate cards to the DOM 
    function renderCandidates(candidates) { 
        candidateList.innerHTML = ''; // Clear previous list 
        if (candidates.length === 0) { 
            candidateList.innerHTML = '<p>No candidates match the current filter.</p>'; 
            return; 
        } 
 
        candidates.forEach(candidate => { 
            const card = document.createElement('div'); 
            card.className = 'candidate-card';
            const skillsHTML = candidate.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join(''); 
 
            card.innerHTML = ` 
                <h2>${candidate.name}</h2> 
                <p><strong>Role:</strong> ${candidate.role ||'N/A'}</p> 
                <p><strong>Experience:</strong> ${candidate.experience_years} years</p> 
                <p><strong>Email:</strong> ${candidate.email}</p> 
                <p><a href="${candidate.linkedin}" target="_blank">LinkedIn Profile</a></p> 
                <div class="skills-container">${skillsHTML}</div> 
            `; 
            candidateList.appendChild(card); 
        }); 
    } 
 
    // Apply filters and sorting 
    function applyFiltersAndSort() { 
        let filteredCandidates = [...allCandidates]; 
 
        // Apply skill filter 
        const filterValue = skillFilter.value.toLowerCase().trim(); 
        if (filterValue) { 
            filteredCandidates = filteredCandidates.filter(c => 
                c.skills.some(skill => skill.includes(filterValue)) 
            ); 
        } 
 
        // Apply sorting 
        const sortValue = sortBy.value; 
        if (sortValue === 'exp_desc') { 
            filteredCandidates.sort((a, b) => b.experience_years - a.experience_years); 
        } else if (sortValue === 'exp_asc') { 
            filteredCandidates.sort((a, b) => a.experience_years - b.experience_years); 
        } else if (sortValue === 'name_asc') { 
            filteredCandidates.sort((a, b) => a.name.localeCompare(b.name)); 
        } 
        renderCandidates(filteredCandidates); 
    } 
 
    // Event Listeners 
    skillFilter.addEventListener('input', applyFiltersAndSort); 
    sortBy.addEventListener('change', applyFiltersAndSort); 
 
    // Initial fetch 
    fetchCandidates(); 
});