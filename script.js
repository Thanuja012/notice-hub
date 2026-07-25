// Default notices to show if LocalStorage is totally empty
const initialNotices = [
    {
        id: 1,
        title: "Google off-Campus Recruitment Drive 2026",
        category: "Placements",
        priority: "high",
        date: "Jul 21, 2026",
        content: "Google software engineer applications close tonight. Ensure your technical portfolios and resumes are uploaded directly into the student placement matrix dashboard."
    },
    {
        id: 2,
        title: "End Semester Timetable Configuration Posted",
        category: "Exams",
        priority: "high",
        date: "Jul 20, 2026",
        content: "The final exam routine is officially locked. Download the PDF schedule directly. Midterm clearing requirements must be settled before hall ticket issuance."
    }
];

// Persistent State Storage Setup
let notices = JSON.parse(localStorage.getItem('campusNotices')) || initialNotices;
if(!localStorage.getItem('campusNotices')) {
    localStorage.setItem('campusNotices', JSON.stringify(notices));
}

let savedNoticeIds = JSON.parse(localStorage.getItem('savedNotices')) || [];
let activeTab = 'all';

// DOM Element Registry
const noticeFeed = document.getElementById("noticeFeed");
const searchBar = document.getElementById("searchBar");
const categoryFilter = document.getElementById("categoryFilter");
const tabAll = document.getElementById("tabAll");
const tabSaved = document.getElementById("tabSaved");
const countAllEl = document.getElementById("countAll");
const countSavedEl = document.getElementById("countSaved");
const noticeForm = document.getElementById("noticeForm");

function updateBadges() {
    countAllEl.textContent = notices.length;
    countSavedEl.textContent = savedNoticeIds.length;
}

// Global Core UI Rendering block
function renderDashboard() {
    noticeFeed.innerHTML = "";
    updateBadges();

    // Standardize input matching values cleanly
    const searchText = searchBar.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    const filtered = notices.filter(notice => {
        if (activeTab === 'saved' && !savedNoticeIds.includes(notice.id)) return false;

        // Fallback catch: If search bar is blank, pass everything through immediately
        if (searchText === "") {
            return (selectedCategory === "all") || (notice.category === selectedCategory);
        }

        // Deep text cross-reference tracking across keys
        const matchesTitle = notice.title.toLowerCase().includes(searchText);
        const matchesContent = notice.content.toLowerCase().includes(searchText);
        const matchesPriority = notice.priority.toLowerCase().includes(searchText);
        const matchesCategoryTag = notice.category.toLowerCase().includes(searchText);

        const textMatchesSomething = matchesTitle || matchesContent || matchesPriority || matchesCategoryTag;
        const categoryMatchesDropdown = (selectedCategory === "all") || (notice.category === selectedCategory);

        return textMatchesSomething && categoryMatchesDropdown;
    });

    if (filtered.length === 0) {
        noticeFeed.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">📂</span>
                <h4>No updates available</h4>
                <p>Try clearing filters or posting a new custom notice above.</p>
            </div>
        `;
        return;
    }

    // Dynamic element printing engine
    filtered.forEach(notice => {
        const isSaved = savedNoticeIds.includes(notice.id);
        const card = document.createElement("div");
        card.className = `notice-card ${notice.priority}`;
        
        card.innerHTML = `
            <div class="notice-header">
                <div class="meta-left">
                    <span class="category-tag">${notice.category}</span>
                    <span class="priority-badge ${notice.priority}">${notice.priority}</span>
                </div>
                <span class="notice-date">${notice.date}</span>
            </div>
            <h3>${notice.title}</h3>
            <p>${notice.content}</p>
            
            <!-- Context Control Interactions Panel -->
            <div class="card-actions" style="position: absolute; top: 1.5rem; right: 1.5rem; display: flex; gap: 0.75rem;">
                <button class="bookmark-btn" onclick="toggleBookmark(${notice.id})" aria-label="Save notice" style="position: static; background: none; border: none; font-size: 1.3rem; cursor: pointer;">
                    ${isSaved ? '⭐️' : '☆'}
                </button>
                <button class="delete-btn" onclick="deleteNotice(${notice.id})" aria-label="Delete notice" style="background: none; border: none; font-size: 1.2rem; cursor: pointer;">
                    🗑️
                </button>
            </div>
        `;
        noticeFeed.appendChild(card);
    });
}

// Form Interceptor for Submitting Live Notices Dynamically
noticeForm.addEventListener("submit", (e) => {
    e.preventDefault(); // Prevents page reload

    // Read form values safely
    const titleVal = document.getElementById("formTitle").value;
    const catVal = document.getElementById("formCategory").value;
    const priVal = document.getElementById("formPriority").value;
    const contentVal = document.getElementById("formContent").value;

    const newNotice = {
        id: Date.now(), // Unique identifier timestamp
        title: titleVal,
        category: catVal,
        priority: priVal,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        content: contentVal
    };

    // 1. Save entry data to array and storage memory
    notices.unshift(newNotice);
    localStorage.setItem('campusNotices', JSON.stringify(notices));
    
    // 2. Clear out the sticky filtering criteria to force clear display paths
    searchBar.value = "";
    categoryFilter.value = "all";
    activeTab = 'all';
    
    // Reset visual tab button styles to active states
    document.getElementById("tabAll").className = "tab-btn active";
    document.getElementById("tabSaved").className = "tab-btn";

    // 3. Clear form inputs and force clean layout repaint execution
    noticeForm.reset();
    renderDashboard();
});

// Interactive Global Bookmark Toggle Callback Method
window.toggleBookmark = function(id) {
    if (savedNoticeIds.includes(id)) {
        savedNoticeIds = savedNoticeIds.filter(item => item !== id);
    } else {
        savedNoticeIds.push(id);
    }
    localStorage.setItem('savedNotices', JSON.stringify(savedNoticeIds));
    renderDashboard();
};

// Interactive Delete Notice Callback Method
window.deleteNotice = function(id) {
    // Remove from the master notices database list
    notices = notices.filter(notice => notice.id !== id);
    localStorage.setItem('campusNotices', JSON.stringify(notices));
    
    // Remove from saved bookmarks list if it was bookmarked
    savedNoticeIds = savedNoticeIds.filter(item => item !== id);
    localStorage.setItem('savedNotices', JSON.stringify(savedNoticeIds));
    
    renderDashboard();
};

// Application Action Observers
searchBar.addEventListener("input", renderDashboard);
categoryFilter.addEventListener("change", renderDashboard);

tabAll.addEventListener("click", () => { 
    activeTab = 'all'; 
    tabAll.className = "tab-btn active"; 
    tabSaved.className = "tab-btn"; 
    renderDashboard(); 
});

tabSaved.addEventListener("click", () => { 
    activeTab = 'saved'; 
    tabSaved.className = "tab-btn active"; 
    tabAll.className = "tab-btn"; 
    renderDashboard(); 
});

// Night Mode Engine Configuration Setup
const themeToggle = document.getElementById('themeToggle');
if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
}

themeToggle.addEventListener('click', () => {
    let isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
    localStorage.setItem('theme', isDark ? 'light' : 'dark');
});

// First runtime initialization draw sweep loop step execution
renderDashboard();
