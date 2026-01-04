// State management
let technologies = [];
let currentCategory = 'all';

// DOM elements
const techGrid = document.getElementById('techGrid');
const searchInput = document.getElementById('searchInput');
const noResults = document.getElementById('noResults');
const navLinks = document.querySelectorAll('.nav-links a');

// Initialize app
async function init() {
    try {
        await loadTechnologies();
        setupEventListeners();
        renderTechnologies();
    } catch (error) {
        console.error('Error initializing app:', error);
        showError('Failed to load technologies. Please refresh the page.');
    }
}

// Load technologies from JSON
async function loadTechnologies() {
    try {
        const response = await fetch('data/technologies.json');
        if (!response.ok) {
            throw new Error('Failed to fetch technologies');
        }
        technologies = await response.json();
    } catch (error) {
        console.error('Error loading technologies:', error);
        throw error;
    }
}

// Setup event listeners
function setupEventListeners() {
    // Category filter
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();

            // Update active state
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Update current category
            currentCategory = link.dataset.category;

            // Render filtered technologies
            renderTechnologies();
        });
    });

    // Search functionality
    searchInput.addEventListener('input', (e) => {
        renderTechnologies(e.target.value);
    });
}

// Render technologies
function renderTechnologies(searchTerm = '') {
    // Filter technologies
    let filtered = technologies;

    // Filter by category
    if (currentCategory !== 'all') {
        filtered = filtered.filter(tech => tech.category === currentCategory);
    }

    // Filter by search term
    if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(tech =>
            tech.name.toLowerCase().includes(term) ||
            tech.description.toLowerCase().includes(term)
        );
    }

    // Clear grid
    techGrid.innerHTML = '';

    // Show/hide no results message
    if (filtered.length === 0) {
        noResults.style.display = 'block';
        return;
    } else {
        noResults.style.display = 'none';
    }

    // Render cards
    filtered.forEach(tech => {
        const card = createTechCard(tech);
        techGrid.appendChild(card);
    });
}

// Create technology card
function createTechCard(tech) {
    const card = document.createElement('div');
    card.className = 'tech-card';

    const categoryLabel = formatCategory(tech.category);

    card.innerHTML = `
        <h3>${tech.name}</h3>
        <span class="tech-category">${categoryLabel}</span>
        <p>${tech.description}</p>
        <div class="tech-links">
            ${tech.links.map(link => `
                <a href="${link.url}" class="tech-link" target="_blank" rel="noopener noreferrer">
                    ${link.label}
                </a>
            `).join('')}
        </div>
    `;

    return card;
}

// Format category for display
function formatCategory(category) {
    const categoryMap = {
        'programming': 'Programming',
        'web': 'Web Development',
        'database': 'Database',
        'tools': 'Tools'
    };
    return categoryMap[category] || category;
}

// Show error message
function showError(message) {
    techGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 2rem;">
            <p style="color: #ef4444; font-size: 1.1rem;">${message}</p>
        </div>
    `;
}

// Start the app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
