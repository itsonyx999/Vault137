
// app.js - Core application logic for Vault.137 CODEX (Login Screen and System Messages)

document.addEventListener("DOMContentLoaded", () => {
    console.log("DOM fully loaded and parsed. Initializing app...");
    initializeLoginScreen(); // Start with the login screen
});

let db; // Will be initialized after login
let currentCategories = [];
let currentActiveCategoryId = null;
let currentSubsections = [];
let currentActiveSubsectionId = null;
let isEditingCategory = false;
let categoryToEditId = null;
let isEditingSubsection = false;
let subsectionToEditId = null;
let parentCategoryIdForSubsection = null;
let isEditingEntry = false;
let entryToEditId = null;

const loginScreen = document.getElementById("login-screen");
const terminalOutput = document.getElementById("terminal-output");
const terminalInput = document.getElementById("terminal-input");
const spinSymbol = document.getElementById("spin-symbol");
const mainInterface = document.getElementById("main-interface");

function typeTerminalMessage(message, speed = 50, onComplete = null) {
    let i = 0;
    terminalOutput.innerHTML = ""; // Clear previous output
    function type() {
        if (i < message.length) {
            terminalOutput.innerHTML += message.charAt(i);
            i++;
            setTimeout(type, speed);
        }
        else if (onComplete) {
            onComplete();
        }
    }
    type();
}

function initializeLoginScreen() {
    if (!loginScreen || !terminalOutput || !terminalInput || !mainInterface || !spinSymbol) {
        console.error("Login screen elements not found!");
        // Fallback to main app if login screen is broken, or show error
        alert("Critical error: UI components missing. Application cannot start correctly.");
        // attemptToInitializeMainApp(); // Or just stop
        return;
    }

    mainInterface.style.display = "none";
    loginScreen.style.display = "grid";
    terminalInput.disabled = true;
    spinSymbol.style.display = "block";

    const bootMessages = [
        { text: "WAYPOINT-97 OS Initializing...", speed: 70 },
        { text: "METAWARE BIOS v3.1.7... OK", speed: 50 },
        { text: "Memory Check: 65536 Zettabytes... OK", speed: 30 },
        { text: "Quantum Entanglement Link... ACTIVE", speed: 50 },
        { text: "VAULT.137 CODEX - SECURE ACCESS POINT", speed: 60 },
        { text: "Awaiting Nexus Foundation Credentials...", speed: 70}
    ];

    let currentMessage = 0;
    function displayNextMessage() {
        if (currentMessage < bootMessages.length) {
            typeTerminalMessage(bootMessages[currentMessage].text, bootMessages[currentMessage].speed, () => {
                currentMessage++;
                setTimeout(displayNextMessage, 300); // Pause between messages
            });
        }
        else {
            terminalOutput.innerHTML += "<br>> Enter Access Command:";
            terminalInput.placeholder = "RedAccess:V137\\Core\\...";
            terminalInput.disabled = false;
            terminalInput.focus();
            spinSymbol.style.display = "none"; // Hide spinner once ready for input
        }
    }

    displayNextMessage();

    terminalInput.addEventListener("keypress", function(event) {
        if (event.key === "Enter") {
            event.preventDefault();
            const command = terminalInput.value.trim();
            terminalInput.disabled = true;
            terminalOutput.innerHTML += `<br><span style='color: var(--secondary-text-color, #888);'> > ${command}</span>`; // Echo command
            processLoginCommand(command);
            terminalInput.value = "";
        }
    });
}

function processLoginCommand(command) {
    typeTerminalMessage("Processing Command...", 50, () => {
        setTimeout(() => {
            if (command.toLowerCase() === "redaccess:v137\core\godmode" || command.toLowerCase() === "access" || command.toLowerCase() === "login" || command === "") { // Allow empty for quick access
                typeTerminalMessage("[OVERRIDE ACCEPTED!]", 100, () => {
                    setTimeout(() => {
                        typeTerminalMessage("Requesting Access-Point 'QDRC\\V137\\X0097'...", 50, () => {
                            setTimeout(() => {
                                typeTerminalMessage("Downloading Logs.. Loading.. Success!", 50, () => {
                                    setTimeout(() => {
                                        typeTerminalMessage("Welcome, Operator. Vault.137 CODEX Online.", 70, () => {
                                            setTimeout(startMainApplication, 1000);
                                        });
                                    }, 500);
                                });
                            }, 700);
                        });
                    }, 500);
                });
            } else {
                typeTerminalMessage("[ACCESS DENIED] - Invalid Credentials.", 70, () => {
                    setTimeout(() => {
                        terminalOutput.innerHTML += "<br>> Enter Access Command:";
                        terminalInput.disabled = false;
                        terminalInput.focus();
                    }, 1000);
                });
            }
        }, 500);
    });
}

function startMainApplication() {
    loginScreen.style.display = "none";
    mainInterface.style.display = "flex";

    if (!window.loreAppDB || !window.loreAppDB.openDB) {
        console.error("loreAppDB is not initialized. Make sure database.js is loaded and exposes its functions correctly.");
        alert("Error: Database module not found. The application cannot start.");
        return;
    }

    window.loreAppDB.openDB().then((database) => {
        db = database; // Assign the opened DB instance globally for app.js
        console.log("Database connection confirmed in app.js after login.");
        initializeApp();
    }).catch(error => {
        console.error("Failed to open DB from app.js after login:", error);
        alert("Error: Could not connect to the database. Please try refreshing.");
    });
}

// ------------- START OF PREVIOUS app.js CONTENT ------------- 
// (Ensure this is appended correctly and initializeApp is the one called after login)
// The initializeApp function below will be the main app logic post-login.

function initializeApp() {
    console.log("Vault.137 CODEX Application Initializing (Post-Login)...");
    setupEventListeners();
    loadCategories().then(() => {
        if (!currentActiveCategoryId && currentCategories.length > 0) {
            selectCategory(currentCategories[0].id);
        } else if (currentCategories.length === 0) {
            clearMainContentHeader();
            clearEntryList();
            renderSubsections([], null);
            const editViewBtn = document.getElementById("edit-current-view-btn");
            if (editViewBtn) editViewBtn.disabled = true;
            const addEntryGlobalBtn = document.getElementById("add-entry");
            if(addEntryGlobalBtn) addEntryGlobalBtn.disabled = true;
        }
        if (currentCategories.length > 0) {
            const addEntryGlobalBtn = document.getElementById("add-entry");
            if(addEntryGlobalBtn) addEntryGlobalBtn.disabled = false;
        }
    });
    // TODO: Load settings and apply theme, Funbox effects etc.
    // loadAndApplySettings(); 
}

function setupEventListeners() {
    const addCategoryBtn = document.getElementById("add-category");
    if (addCategoryBtn) {
        addCategoryBtn.addEventListener("click", handleShowAddCategoryModal);
    }

    const categoryForm = document.getElementById("edit-view-form"); 
    if (categoryForm) {
        // This onsubmit is now managed dynamically by modal openers
        // categoryForm.addEventListener("submit", handleSaveCategory); 
    }

    const cancelEditViewBtn = document.getElementById("cancel-edit-view");
    if(cancelEditViewBtn) {
        cancelEditViewBtn.addEventListener("click", () => closeEditViewModal());
    }

    const categoryListEl = document.getElementById("category-list");
    if (categoryListEl) {
        categoryListEl.addEventListener("click", (event) => {
            if (event.target && event.target.matches("button.category-btn")) {
                const categoryId = parseInt(event.target.dataset.categoryId);
                selectCategory(categoryId);
            }
        });
    }

    const entryFormCancelBtn = document.getElementById("cancel-edit");
    if(entryFormCancelBtn) entryFormCancelBtn.addEventListener("click", closeEntryFormModal);

    const addEntryGlobalBtn = document.getElementById("add-entry");
    if(addEntryGlobalBtn) addEntryGlobalBtn.addEventListener("click", handleShowAddEntryModal);
    
    const entryDetailsCloseBtn = document.getElementById("close-details");
    if(entryDetailsCloseBtn) {
        entryDetailsCloseBtn.addEventListener("click", () => {
            closeEntryDetailsModal();
        });
    }
}

async function loadCategories() {
    try {
        currentCategories = await window.loreAppDB.getAllItems("categories");
        currentCategories.sort((a, b) => (a.order || 0) - (b.order || 0)); 
        renderCategories();
        console.log("Categories loaded and rendered:", currentCategories);
    } catch (error) {
        console.error("Error loading categories:", error);
    }
}

function renderCategories() {
    const categoryListEl = document.getElementById("category-list");
    if (!categoryListEl) return;
    categoryListEl.innerHTML = ""; 
    currentCategories.forEach(category => {
        const button = document.createElement("button");
        button.classList.add("category-btn");
        button.textContent = category.name;
        button.dataset.categoryId = category.id;
        if (category.id === currentActiveCategoryId) {
            button.classList.add("active");
        }
        categoryListEl.appendChild(button);
    });
}

function handleShowAddCategoryModal() {
    isEditingCategory = false;
    categoryToEditId = null;
    const modalTitle = document.getElementById("edit-view-title");
    const viewNameInput = document.getElementById("edit-view-name");
    const deleteButton = document.getElementById("delete-view-btn");
    const form = document.getElementById("edit-view-form");

    if (modalTitle) modalTitle.textContent = "Add New Category";
    if (viewNameInput) viewNameInput.value = "";
    if (deleteButton) deleteButton.style.display = "none";
    if (form) form.onsubmit = handleSaveCategory;
    
    openEditViewModal();
}

function handleShowEditCategoryModal(categoryId) {
    const category = currentCategories.find(cat => cat.id === categoryId);
    if (!category) return;
    isEditingCategory = true;
    categoryToEditId = categoryId;

    const modalTitle = document.getElementById("edit-view-title");
    const viewNameInput = document.getElementById("edit-view-name");
    const deleteButton = document.getElementById("delete-view-btn");
    const form = document.getElementById("edit-view-form");

    if (modalTitle) modalTitle.textContent = "Edit Category Name";
    if (viewNameInput) viewNameInput.value = category.name;
    if (deleteButton) {
        deleteButton.style.display = "block"; 
        deleteButton.onclick = () => handleDeleteCategory(categoryId);
    }
    if (form) form.onsubmit = handleSaveCategory;
    openEditViewModal();
}

async function handleSaveCategory(event) {
    event.preventDefault();
    const viewNameInput = document.getElementById("edit-view-name");
    const categoryName = viewNameInput.value.trim();
    if (!categoryName) {
        alert("Category name cannot be empty.");
        return;
    }
    try {
        if (isEditingCategory && categoryToEditId !== null) {
            const category = currentCategories.find(cat => cat.id === categoryToEditId);
            if (category) {
                const updatedCategory = { ...category, name: categoryName, updatedAt: new Date().toISOString() };
                await window.loreAppDB.updateItem("categories", updatedCategory);
            }
        } else {
            const newCategory = {
                name: categoryName,
                order: currentCategories.length > 0 ? Math.max(...currentCategories.map(c => c.order || 0)) + 1 : 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            await window.loreAppDB.addItem("categories", newCategory);
        }
        await loadCategories(); 
        closeEditViewModal();
    } catch (error) {
        console.error("Error saving category:", error);
        alert("Failed to save category.");
    }
}

async function handleDeleteCategory(categoryId) {
    if (!categoryId) return;
    const confirmDeletionsToggle = document.getElementById("confirm-deletions-toggle");
    const confirmDeletions = confirmDeletionsToggle ? confirmDeletionsToggle.checked : true;
    if (confirmDeletions && !confirm("Are you sure you want to delete this category and ALL its subsections and entries? This action CANNOT be undone.")) {
        return;
    }
    try {
        // Cascading delete
        const entriesToDelete = await window.loreAppDB.getAllItemsByIndex("entries", "categoryId", categoryId);
        for (const entry of entriesToDelete) {
            await window.loreAppDB.deleteItem("entries", entry.id);
            // TODO: Delete associated media files from media_files store if they are not referenced elsewhere
        }
        const subsectionsToDelete = await window.loreAppDB.getAllItemsByIndex("subsections", "categoryId", categoryId);
        for (const subsection of subsectionsToDelete) {
            await window.loreAppDB.deleteItem("subsections", subsection.id);
        }
        await window.loreAppDB.deleteItem("categories", categoryId);
        console.log(`Category ${categoryId} and its contents deleted.`);
        if (currentActiveCategoryId === categoryId) {
            currentActiveCategoryId = null;
            clearMainContentHeader(); 
            clearEntryList(); 
        }
        await loadCategories();
        if (!currentActiveCategoryId && currentCategories.length > 0) {
             selectCategory(currentCategories[0].id);
        } else if (currentCategories.length === 0) {
            clearMainContentHeader();
            clearEntryList();
            renderSubsections([], null);
            document.getElementById("edit-current-view-btn").disabled = true;
            document.getElementById("add-entry").disabled = true;
        }
        closeEditViewModal();
    } catch (error) {
        console.error("Error deleting category:", error);
        alert("Failed to delete category.");
    }
}

async function selectCategory(categoryId) {
    currentActiveCategoryId = categoryId;
    currentActiveSubsectionId = null; 
    const category = currentCategories.find(cat => cat.id === categoryId);
    if (!category) {
        console.warn(`Category with ID ${categoryId} not found.`);
        clearMainContentHeader();
        clearEntryList();
        renderSubsections([], null); 
        return;
    }
    renderCategories(); 
    updateCategoryHeader(category.name, `Manage content for ${category.name}.`); 
    const editViewBtn = document.getElementById("edit-current-view-btn");
    if (editViewBtn) {
        editViewBtn.disabled = false;
        editViewBtn.onclick = () => handleShowEditCategoryModal(categoryId);
    }
    document.getElementById("edit-view-form").onsubmit = handleSaveCategory;
    await loadSubsectionsForCategory(categoryId);
    loadEntriesForCategory(categoryId, null); 
}

function updateCategoryHeader(title, description = "") {
    const categoryHeaderEl = document.getElementById("category-header");
    if (categoryHeaderEl) {
        // Ensure existing add subsection button is removed before re-rendering
        const existingAddSubBtn = categoryHeaderEl.querySelector("#add-subsection-btn");
        if(existingAddSubBtn) existingAddSubBtn.remove();

        let headerContentHTML = `
            <div style="display: flex; align-items: center; justify-content: space-between; width: 100%;">
                <div>
                    <h2>${title}</h2>
                    ${description ? `<p>${description}</p>` : ""}
                </div>
            </div>
        `;
        categoryHeaderEl.innerHTML = headerContentHTML;
        
        // Re-add "Add Subsection" button if a category is active
        if (currentActiveCategoryId !== null) {
            const addSubsectionBtn = document.createElement("button");
            addSubsectionBtn.id = "add-subsection-btn";
            addSubsectionBtn.textContent = "+ Add Subsection";
            addSubsectionBtn.classList.add("header-btn"); 
            addSubsectionBtn.style.marginLeft = "10px";
            addSubsectionBtn.onclick = () => handleShowAddSubsectionModal(currentActiveCategoryId);
            categoryHeaderEl.firstChild.appendChild(addSubsectionBtn);
        }
    }
}

function clearMainContentHeader() {
    const categoryHeaderEl = document.getElementById("category-header");
    if (categoryHeaderEl) categoryHeaderEl.innerHTML = "<h2>Select or create a category to begin.</h2>";
    const editViewBtn = document.getElementById("edit-current-view-btn");
    if (editViewBtn) editViewBtn.disabled = true;
}

function clearEntryList() {
    const entryListEl = document.getElementById("entry-list");
    if (entryListEl) entryListEl.innerHTML = "<p>No entries to display in the category root.</p>";
}

const editViewModalOverlay = document.getElementById("edit-view-overlay");
const editViewModalContent = document.getElementById("edit-view-modal");

function openEditViewModal() {
    if (editViewModalOverlay && editViewModalContent) {
        editViewModalOverlay.classList.add("show");
        editViewModalContent.classList.add("show");
        document.getElementById("edit-view-name").focus();
    }
}

function closeEditViewModal() {
    if (editViewModalOverlay && editViewModalContent) {
        editViewModalOverlay.classList.remove("show");
        editViewModalContent.classList.remove("show");
    }
    isEditingCategory = false;
    categoryToEditId = null;
    isEditingSubsection = false;
    subsectionToEditId = null;
    parentCategoryIdForSubsection = null;
    const form = document.getElementById("edit-view-form");
    if(form) form.onsubmit = null; 
}

async function loadSubsectionsForCategory(categoryId) {
    if (!categoryId) {
        renderSubsections([], null);
        return;
    }
    try {
        currentSubsections = await window.loreAppDB.getAllItemsByIndex("subsections", "categoryId",