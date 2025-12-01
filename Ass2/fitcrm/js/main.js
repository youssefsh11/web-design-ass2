// FitCRM - Main JavaScript File
// Handles all client management, data persistence, and UI interactions

// ==================== DATA MANAGEMENT ====================

/**
 * Storage keys for localStorage
 */
const STORAGE_KEYS = {
    CLIENTS: 'fitcrm_clients',
    SESSIONS: 'fitcrm_sessions',
    WORKOUT_PLANS: 'fitcrm_workout_plans',
    NOTES: 'fitcrm_notes',
    ATTACHMENTS: 'fitcrm_attachments'
};

/**
 * Initialize data storage
 */
function initStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.CLIENTS)) {
        localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.SESSIONS)) {
        localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.WORKOUT_PLANS)) {
        localStorage.setItem(STORAGE_KEYS.WORKOUT_PLANS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.NOTES)) {
        localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ATTACHMENTS)) {
        localStorage.setItem(STORAGE_KEYS.ATTACHMENTS, JSON.stringify([]));
    }
}

/**
 * Get all clients from localStorage
 */
function getClients() {
    const clients = localStorage.getItem(STORAGE_KEYS.CLIENTS);
    return clients ? JSON.parse(clients) : [];
}

/**
 * Save clients to localStorage
 */
function saveClients(clients) {
    localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
}

/**
 * Get client by ID
 */
function getClientById(id) {
    const clients = getClients();
    return clients.find(client => client.id === id);
}

/**
 * Generate unique ID
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Convert image to base64 for storage
 */
function imageToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// ==================== CLIENT MANAGEMENT ====================

/**
 * Add or update client
 */
function saveClient(clientData) {
    const clients = getClients();
    const clientId = document.getElementById('client-id').value;
    
    if (clientId) {
        // Update existing client
        const index = clients.findIndex(c => c.id === clientId);
        if (index !== -1) {
            clients[index] = { ...clients[index], ...clientData };
        }
    } else {
        // Add new client
        const newClient = {
            id: generateId(),
            ...clientData,
            createdAt: new Date().toISOString()
        };
        clients.push(newClient);
    }
    
    saveClients(clients);
    return clientId || clients[clients.length - 1].id;
}

/**
 * Delete client
 */
function deleteClient(clientId) {
    const clients = getClients();
    const filtered = clients.filter(c => c.id !== clientId);
    saveClients(filtered);
    
    // Also delete related data
    deleteClientSessions(clientId);
    deleteClientWorkoutPlans(clientId);
    deleteClientNotes(clientId);
    deleteClientAttachments(clientId);
}

/**
 * Search clients by name
 */
function searchClients(query) {
    const clients = getClients();
    if (!query) return clients;
    
    const lowerQuery = query.toLowerCase();
    return clients.filter(client => 
        client.name.toLowerCase().includes(lowerQuery)
    );
}

// ==================== FORM HANDLING ====================

/**
 * Initialize form
 */
function initForm() {
    const form = document.getElementById('client-form');
    const photoInput = document.getElementById('profile-photo');
    const photoPreview = document.getElementById('photo-preview');
    const cancelBtn = document.getElementById('cancel-edit-btn');
    
    // Handle photo preview
    photoInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (file) {
            try {
                const base64 = await imageToBase64(file);
                photoPreview.innerHTML = `<img src="${base64}" alt="Profile preview">`;
            } catch (error) {
                console.error('Error loading image:', error);
            }
        }
    });
    
    // Handle form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }
        
        const formData = new FormData(form);
        const clientData = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            fitnessGoal: formData.get('fitnessGoal'),
            membershipStart: formData.get('membershipStart'),
            trainingHistory: formData.get('trainingHistory') || '',
            notes: formData.get('notes') || ''
        };
        
        // Handle profile photo
        const photoFile = photoInput.files[0];
        if (photoFile) {
            try {
                clientData.profilePhoto = await imageToBase64(photoFile);
            } catch (error) {
                console.error('Error processing photo:', error);
            }
        }
        
        const clientId = saveClient(clientData);
        resetForm();
        showNotification('Client saved successfully!', 'success');
        
        // Switch to list view
        setTimeout(() => {
            showPage('list');
            renderClientList();
        }, 500);
    });
    
    // Handle cancel edit
    cancelBtn.addEventListener('click', () => {
        resetForm();
    });
}

/**
 * Validate form
 */
function validateForm() {
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const fitnessGoal = document.getElementById('fitness-goal').value;
    const membershipStart = document.getElementById('membership-start').value;
    
    if (!name) {
        showNotification('Please enter client name', 'error');
        return false;
    }
    
    if (!email || !isValidEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return false;
    }
    
    if (!phone) {
        showNotification('Please enter phone number', 'error');
        return false;
    }
    
    if (!fitnessGoal) {
        showNotification('Please select a fitness goal', 'error');
        return false;
    }
    
    if (!membershipStart) {
        showNotification('Please select membership start date', 'error');
        return false;
    }
    
    return true;
}

/**
 * Validate email format
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Reset form
 */
function resetForm() {
    document.getElementById('client-form').reset();
    document.getElementById('client-id').value = '';
    document.getElementById('photo-preview').innerHTML = '';
    document.getElementById('submit-btn').textContent = 'Add Client';
    document.getElementById('cancel-edit-btn').style.display = 'none';
}

/**
 * Populate form for editing
 */
function populateFormForEdit(client) {
    document.getElementById('client-id').value = client.id;
    document.getElementById('name').value = client.name || '';
    document.getElementById('email').value = client.email || '';
    document.getElementById('phone').value = client.phone || '';
    document.getElementById('fitness-goal').value = client.fitnessGoal || '';
    document.getElementById('membership-start').value = client.membershipStart || '';
    document.getElementById('training-history').value = client.trainingHistory || '';
    document.getElementById('notes').value = client.notes || '';
    
    if (client.profilePhoto) {
        document.getElementById('photo-preview').innerHTML = 
            `<img src="${client.profilePhoto}" alt="Profile photo">`;
    }
    
    document.getElementById('submit-btn').textContent = 'Update Client';
    document.getElementById('cancel-edit-btn').style.display = 'inline-block';
    
    showPage('form');
    document.getElementById('form-page').scrollIntoView({ behavior: 'smooth' });
}

// ==================== CLIENT LIST RENDERING ====================

/**
 * Render client list
 */
function renderClientList(clients = null) {
    const container = document.getElementById('clients-container');
    const noClients = document.getElementById('no-clients');
    
    const clientsToRender = clients || getClients();
    
    if (clientsToRender.length === 0) {
        container.innerHTML = '';
        noClients.style.display = 'block';
        return;
    }
    
    noClients.style.display = 'none';
    container.innerHTML = clientsToRender.map(client => `
        <div class="client-card" data-client-id="${client.id}">
            <div class="client-card-header">
                ${client.profilePhoto ? 
                    `<img src="${client.profilePhoto}" alt="${client.name}" class="client-photo">` :
                    `<div class="client-photo" style="background: var(--primary-color); color: white; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; font-weight: bold;">${client.name.charAt(0).toUpperCase()}</div>`
                }
                <div>
                    <div class="client-name">${client.name}</div>
                    <div class="client-goal">${formatGoal(client.fitnessGoal)}</div>
                </div>
            </div>
            <div class="client-info">
                <p>📧 ${client.email}</p>
                <p>📞 ${client.phone}</p>
                <p>📅 Member since: ${formatDate(client.membershipStart)}</p>
            </div>
            <div class="client-actions">
                <button class="btn btn-primary" onclick="viewClient('${client.id}')">View</button>
                <button class="btn btn-secondary" onclick="editClient('${client.id}')">Edit</button>
                <button class="btn btn-danger" onclick="confirmDeleteClient('${client.id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

/**
 * Format fitness goal
 */
function formatGoal(goal) {
    const goalMap = {
        'weight-loss': 'Weight Loss',
        'muscle-gain': 'Muscle Gain',
        'strength': 'Strength Training',
        'endurance': 'Endurance',
        'flexibility': 'Flexibility',
        'general-fitness': 'General Fitness'
    };
    return goalMap[goal] || goal;
}

/**
 * Format date
 */
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * Edit client
 */
function editClient(clientId) {
    const client = getClientById(clientId);
    if (client) {
        populateFormForEdit(client);
    }
}

/**
 * View client details
 */
function viewClient(clientId) {
    const client = getClientById(clientId);
    if (!client) return;
    
    renderClientDetail(client);
    showPage('detail');
}

/**
 * Confirm delete client
 */
function confirmDeleteClient(clientId) {
    const client = getClientById(clientId);
    if (!client) return;
    
    showModal(
        `Are you sure you want to delete ${client.name}? This action cannot be undone.`,
        () => {
            deleteClient(clientId);
            renderClientList();
            showNotification('Client deleted successfully', 'success');
        }
    );
}

// ==================== CLIENT DETAIL VIEW ====================

/**
 * Render client detail view
 */
async function renderClientDetail(client) {
    const container = document.getElementById('client-detail-container');
    
    // Get related data
    const sessions = getClientSessions(client.id);
    const workoutPlan = getClientWorkoutPlan(client.id);
    const notes = getClientNotes(client.id);
    const attachments = getClientAttachments(client.id);
    
    // Fetch suggested exercises
    const exercises = await fetchSuggestedExercises(client.fitnessGoal);
    
    container.innerHTML = `
        <div class="client-detail">
            <div class="detail-header">
                ${client.profilePhoto ? 
                    `<img src="${client.profilePhoto}" alt="${client.name}" class="detail-photo">` :
                    `<div class="detail-photo" style="background: var(--primary-color); color: white; display: flex; align-items: center; justify-content: center; font-size: 3rem; font-weight: bold;">${client.name.charAt(0).toUpperCase()}</div>`
                }
                <div class="detail-info">
                    <h2>${client.name}</h2>
                    <p>📧 ${client.email}</p>
                    <p>📞 ${client.phone}</p>
                    <p>🎯 Goal: ${formatGoal(client.fitnessGoal)}</p>
                    <p>📅 Member since: ${formatDate(client.membershipStart)}</p>
                </div>
            </div>
            
            <div class="detail-section">
                <h3>Training History</h3>
                <p>${client.trainingHistory || 'No training history provided.'}</p>
            </div>
            
            <div class="detail-section">
                <h3>Suggested Exercises for Next Session</h3>
                <div class="exercises-grid">
                    ${exercises.map(ex => `
                        <div class="exercise-card">
                            <h4>${ex.name}</h4>
                            <p>${ex.description || 'No description available'}</p>
                            ${ex.muscles && ex.muscles.length > 0 ? 
                                `<p><strong>Muscles:</strong> ${ex.muscles.join(', ')}</p>` : ''
                            }
                        </div>
                    `).join('')}
                </div>
            </div>
            
            ${renderGoalReminders(client)}
            
            ${renderProgressTracking(client.id, sessions)}
            
            ${renderWorkoutPlan(client.id, workoutPlan)}
            
            ${renderNotesSection(client.id, notes)}
            
            ${renderAttachmentsSection(client.id, attachments)}
        </div>
    `;
    
    // Initialize progress chart
    if (sessions.length > 0) {
        renderProgressChart(client.id, sessions);
    }
}

/**
 * Render goal reminders
 */
function renderGoalReminders(client) {
    const goal = client.fitnessGoal;
    const startDate = new Date(client.membershipStart);
    const daysSince = Math.floor((Date.now() - startDate) / (1000 * 60 * 60 * 24));
    
    let reminder = '';
    if (daysSince > 30 && !hasRecentProgress(client.id)) {
        reminder = `
            <div class="goal-reminder">
                <h4>⚠️ Goal Progress Reminder</h4>
                <p>It's been ${daysSince} days since ${client.name} started. Consider checking in on their progress toward their ${formatGoal(goal)} goal.</p>
            </div>
        `;
    }
    
    return reminder;
}

/**
 * Check if client has recent progress
 */
function hasRecentProgress(clientId) {
    const sessions = getClientSessions(clientId);
    if (sessions.length === 0) return false;
    
    const recentSession = sessions[sessions.length - 1];
    const sessionDate = new Date(recentSession.date);
    const daysAgo = Math.floor((Date.now() - sessionDate) / (1000 * 60 * 60 * 24));
    
    return daysAgo <= 7;
}

// ==================== PROGRESS TRACKING ====================

/**
 * Get client sessions
 */
function getClientSessions(clientId) {
    const sessions = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    const allSessions = sessions ? JSON.parse(sessions) : [];
    return allSessions.filter(s => s.clientId === clientId).sort((a, b) => 
        new Date(b.date) - new Date(a.date)
    );
}

/**
 * Save session
 */
function saveSession(sessionData) {
    const sessions = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    const allSessions = sessions ? JSON.parse(sessions) : [];
    
    const newSession = {
        id: generateId(),
        ...sessionData,
        createdAt: new Date().toISOString()
    };
    
    allSessions.push(newSession);
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(allSessions));
}

/**
 * Delete client sessions
 */
function deleteClientSessions(clientId) {
    const sessions = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    const allSessions = sessions ? JSON.parse(sessions) : [];
    const filtered = allSessions.filter(s => s.clientId !== clientId);
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(filtered));
}

/**
 * Render progress tracking section
 */
function renderProgressTracking(clientId, sessions) {
    return `
        <div class="detail-section">
            <h3>Progress Tracking</h3>
            <div class="progress-form">
                <h4>Log New Workout Session</h4>
                <form id="progress-form-${clientId}" class="progress-form-inner">
                    <div class="form-group">
                        <label>Date</label>
                        <input type="date" id="session-date-${clientId}" required>
                    </div>
                    <div class="form-group">
                        <label>Exercise Type</label>
                        <input type="text" id="exercise-type-${clientId}" placeholder="e.g., Bench Press" required>
                    </div>
                    <div class="form-group">
                        <label>Reps</label>
                        <input type="number" id="exercise-reps-${clientId}" min="1" required>
                    </div>
                    <div class="form-group">
                        <label>Weight (lbs)</label>
                        <input type="number" id="exercise-weight-${clientId}" min="0" step="0.5" required>
                    </div>
                    <button type="submit" class="btn btn-primary">Log Session</button>
                </form>
            </div>
            
            <div class="progress-entries">
                <h4>Workout History</h4>
                ${sessions.length === 0 ? 
                    '<p>No workout sessions logged yet.</p>' :
                    sessions.map(session => `
                        <div class="progress-entry">
                            <strong>${formatDate(session.date)}</strong>
                            <p><strong>Exercise:</strong> ${session.exerciseType}</p>
                            <p><strong>Reps:</strong> ${session.reps} | <strong>Weight:</strong> ${session.weight} lbs</p>
                        </div>
                    `).join('')
                }
            </div>
            
            ${sessions.length > 0 ? `<div class="progress-chart" id="progress-chart-${clientId}"></div>` : ''}
        </div>
    `;
}

/**
 * Render progress chart
 */
function renderProgressChart(clientId, sessions) {
    const chartContainer = document.getElementById(`progress-chart-${clientId}`);
    if (!chartContainer) return;
    
    // Simple text-based chart (can be enhanced with Chart.js)
    const chartData = sessions.map(s => ({
        date: formatDate(s.date),
        weight: parseFloat(s.weight)
    }));
    
    const maxWeight = Math.max(...chartData.map(d => d.weight));
    const minWeight = Math.min(...chartData.map(d => d.weight));
    
    chartContainer.innerHTML = `
        <h4>Weight Progression</h4>
        <div style="display: flex; align-items: flex-end; gap: 5px; height: 200px; margin-top: 1rem;">
            ${chartData.map((d, i) => {
                const height = ((d.weight - minWeight) / (maxWeight - minWeight || 1)) * 100;
                return `
                    <div style="flex: 1; display: flex; flex-direction: column; align-items: center;">
                        <div style="background: var(--primary-color); width: 100%; height: ${height}%; border-radius: 4px 4px 0 0; min-height: 10px;"></div>
                        <div style="font-size: 0.7rem; margin-top: 0.5rem; text-align: center; transform: rotate(-45deg); transform-origin: top left; white-space: nowrap;">${d.date}</div>
                    </div>
                `;
            }).join('')}
        </div>
        <div style="margin-top: 1rem; text-align: center;">
            <p><strong>Max Weight:</strong> ${maxWeight} lbs | <strong>Min Weight:</strong> ${minWeight} lbs</p>
        </div>
    `;
}

// ==================== WORKOUT PLANS ====================

/**
 * Get client workout plan
 */
function getClientWorkoutPlan(clientId) {
    const plans = localStorage.getItem(STORAGE_KEYS.WORKOUT_PLANS);
    const allPlans = plans ? JSON.parse(plans) : [];
    return allPlans.find(p => p.clientId === clientId);
}

/**
 * Save workout plan
 */
function saveWorkoutPlan(planData) {
    const plans = localStorage.getItem(STORAGE_KEYS.WORKOUT_PLANS);
    const allPlans = plans ? JSON.parse(plans) : [];
    
    const existingIndex = allPlans.findIndex(p => p.clientId === planData.clientId);
    
    if (existingIndex !== -1) {
        allPlans[existingIndex] = planData;
    } else {
        allPlans.push(planData);
    }
    
    localStorage.setItem(STORAGE_KEYS.WORKOUT_PLANS, JSON.stringify(allPlans));
}

/**
 * Delete client workout plans
 */
function deleteClientWorkoutPlans(clientId) {
    const plans = localStorage.getItem(STORAGE_KEYS.WORKOUT_PLANS);
    const allPlans = plans ? JSON.parse(plans) : [];
    const filtered = allPlans.filter(p => p.clientId !== clientId);
    localStorage.setItem(STORAGE_KEYS.WORKOUT_PLANS, JSON.stringify(filtered));
}

/**
 * Render workout plan section
 */
function renderWorkoutPlan(clientId, workoutPlan) {
    return `
        <div class="detail-section">
            <h3>Custom Workout Plan</h3>
            ${workoutPlan ? `
                <div class="workout-plan">
                    ${workoutPlan.days.map(day => `
                        <div class="workout-day">
                            <h4>${day.dayName}</h4>
                            ${day.exercises.map(ex => `
                                <div class="workout-exercise">
                                    <strong>${ex.name}</strong> - ${ex.sets} sets × ${ex.reps} reps
                                    ${ex.weight ? ` @ ${ex.weight} lbs` : ''}
                                </div>
                            `).join('')}
                        </div>
                    `).join('')}
                </div>
                <button class="btn btn-secondary" onclick="editWorkoutPlan('${clientId}')">Edit Plan</button>
            ` : `
                <p>No workout plan created yet.</p>
                <button class="btn btn-primary" onclick="createWorkoutPlan('${clientId}')">Create Workout Plan</button>
            `}
        </div>
    `;
}

/**
 * Create workout plan
 */
function createWorkoutPlan(clientId) {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const plan = {
        clientId,
        days: days.map(day => ({
            dayName: day,
            exercises: []
        }))
    };
    
    saveWorkoutPlan(plan);
    const client = getClientById(clientId);
    if (client) {
        renderClientDetail(client);
    }
}

/**
 * Edit workout plan
 */
function editWorkoutPlan(clientId) {
    // Simplified - in a full implementation, this would open a modal or form
    alert('Workout plan editor - Add exercises for each day. This is a simplified version.');
}

// ==================== NOTES ====================

/**
 * Get client notes
 */
function getClientNotes(clientId) {
    const notes = localStorage.getItem(STORAGE_KEYS.NOTES);
    const allNotes = notes ? JSON.parse(notes) : [];
    return allNotes.filter(n => n.clientId === clientId).sort((a, b) => 
        new Date(b.date) - new Date(a.date)
    );
}

/**
 * Save note
 */
function saveNote(noteData) {
    const notes = localStorage.getItem(STORAGE_KEYS.NOTES);
    const allNotes = notes ? JSON.parse(notes) : [];
    
    const newNote = {
        id: generateId(),
        ...noteData,
        date: new Date().toISOString()
    };
    
    allNotes.push(newNote);
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(allNotes));
}

/**
 * Delete client notes
 */
function deleteClientNotes(clientId) {
    const notes = localStorage.getItem(STORAGE_KEYS.NOTES);
    const allNotes = notes ? JSON.parse(notes) : [];
    const filtered = allNotes.filter(n => n.clientId !== clientId);
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(filtered));
}

/**
 * Render notes section
 */
function renderNotesSection(clientId, notes) {
    return `
        <div class="detail-section">
            <h3>Client Notes</h3>
            <div class="notes-section">
                <form id="note-form-${clientId}" class="note-form">
                    <div class="form-group">
                        <textarea id="note-text-${clientId}" rows="3" placeholder="Add a private note about this client..." required></textarea>
                    </div>
                    <button type="submit" class="btn btn-primary">Add Note</button>
                </form>
                
                <div class="notes-list" style="margin-top: 1.5rem;">
                    ${notes.length === 0 ? 
                        '<p>No notes added yet.</p>' :
                        notes.map(note => `
                            <div class="note-item">
                                <div class="note-date">${formatDate(note.date)}</div>
                                <p>${note.text}</p>
                            </div>
                        `).join('')
                    }
                </div>
            </div>
        </div>
    `;
}

// ==================== ATTACHMENTS ====================

/**
 * Get client attachments
 */
function getClientAttachments(clientId) {
    const attachments = localStorage.getItem(STORAGE_KEYS.ATTACHMENTS);
    const allAttachments = attachments ? JSON.parse(attachments) : [];
    return allAttachments.filter(a => a.clientId === clientId);
}

/**
 * Save attachment
 */
async function saveAttachment(attachmentData) {
    const attachments = localStorage.getItem(STORAGE_KEYS.ATTACHMENTS);
    const allAttachments = attachments ? JSON.parse(attachments) : [];
    
    let fileData = attachmentData.file;
    if (fileData instanceof File) {
        if (fileData.type.startsWith('image/')) {
            fileData = await imageToBase64(fileData);
        } else {
            // For non-image files, store as base64 (simplified)
            fileData = await imageToBase64(fileData);
        }
    }
    
    const newAttachment = {
        id: generateId(),
        clientId: attachmentData.clientId,
        fileName: attachmentData.fileName,
        fileType: attachmentData.fileType,
        fileData: fileData,
        uploadedAt: new Date().toISOString()
    };
    
    allAttachments.push(newAttachment);
    localStorage.setItem(STORAGE_KEYS.ATTACHMENTS, JSON.stringify(allAttachments));
}

/**
 * Delete client attachments
 */
function deleteClientAttachments(clientId) {
    const attachments = localStorage.getItem(STORAGE_KEYS.ATTACHMENTS);
    const allAttachments = attachments ? JSON.parse(attachments) : [];
    const filtered = allAttachments.filter(a => a.clientId !== clientId);
    localStorage.setItem(STORAGE_KEYS.ATTACHMENTS, JSON.stringify(filtered));
}

/**
 * Render attachments section
 */
function renderAttachmentsSection(clientId, attachments) {
    return `
        <div class="detail-section">
            <h3>Attachments</h3>
            <div class="notes-section">
                <form id="attachment-form-${clientId}" class="attachment-form">
                    <div class="form-group">
                        <input type="file" id="attachment-file-${clientId}" accept="image/*,application/pdf" required>
                    </div>
                    <button type="submit" class="btn btn-primary">Upload Attachment</button>
                </form>
                
                <div class="attachments-list" style="margin-top: 1.5rem;">
                    ${attachments.length === 0 ? 
                        '<p>No attachments uploaded yet.</p>' :
                        attachments.map(att => `
                            <div class="attachment-item">
                                ${att.fileType.startsWith('image/') ? 
                                    `<img src="${att.fileData}" alt="${att.fileName}" style="max-width: 100px; max-height: 100px; border-radius: 4px;">` :
                                    `<span>📄 ${att.fileName}</span>`
                                }
                                <span style="font-size: 0.85rem; color: #999;">${formatDate(att.uploadedAt)}</span>
                            </div>
                        `).join('')
                    }
                </div>
            </div>
        </div>
    `;
}

// ==================== API INTEGRATION ====================

/**
 * Fetch suggested exercises from Wger API
 */
async function fetchSuggestedExercises(fitnessGoal) {
    try {
        // Map fitness goals to muscle groups or exercise categories
        const goalMap = {
            'weight-loss': 10, // Cardio
            'muscle-gain': 2,  // Biceps
            'strength': 1,     // Anterior deltoid
            'endurance': 10,   // Cardio
            'flexibility': 14, // Trapezius
            'general-fitness': 8 // Triceps
        };
        
        const categoryId = goalMap[fitnessGoal] || 8;
        
        // Fetch exercises from Wger API
        const response = await fetch(`https://wger.de/api/v2/exercise/?language=2&category=${categoryId}&limit=5`);
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            return data.results.map(ex => ({
                name: ex.name,
                description: ex.description ? ex.description.replace(/<[^>]*>/g, '').substring(0, 100) + '...' : 'No description available',
                muscles: ex.muscles || []
            }));
        }
        
        // Fallback exercises if API fails
        return getFallbackExercises(fitnessGoal);
    } catch (error) {
        console.error('Error fetching exercises:', error);
        return getFallbackExercises(fitnessGoal);
    }
}

/**
 * Get fallback exercises if API fails
 */
function getFallbackExercises(fitnessGoal) {
    const fallbackExercises = {
        'weight-loss': [
            { name: 'Running', description: 'Cardiovascular exercise for weight loss' },
            { name: 'Cycling', description: 'Low-impact cardio workout' },
            { name: 'Jump Rope', description: 'High-intensity interval training' },
            { name: 'Burpees', description: 'Full-body calorie burner' },
            { name: 'Mountain Climbers', description: 'Core and cardio exercise' }
        ],
        'muscle-gain': [
            { name: 'Bench Press', description: 'Chest and triceps development' },
            { name: 'Squats', description: 'Leg and glute building' },
            { name: 'Deadlifts', description: 'Full-body strength builder' },
            { name: 'Pull-ups', description: 'Back and biceps development' },
            { name: 'Overhead Press', description: 'Shoulder and triceps builder' }
        ],
        'strength': [
            { name: 'Barbell Squat', description: 'Lower body strength' },
            { name: 'Deadlift', description: 'Posterior chain strength' },
            { name: 'Bench Press', description: 'Upper body pushing strength' },
            { name: 'Overhead Press', description: 'Shoulder strength' },
            { name: 'Bent-over Row', description: 'Back pulling strength' }
        ],
        'endurance': [
            { name: 'Long Distance Running', description: 'Cardiovascular endurance' },
            { name: 'Swimming', description: 'Full-body endurance workout' },
            { name: 'Rowing', description: 'Upper body endurance' },
            { name: 'Cycling', description: 'Lower body endurance' },
            { name: 'Circuit Training', description: 'Mixed endurance training' }
        ],
        'flexibility': [
            { name: 'Yoga Stretches', description: 'Full-body flexibility' },
            { name: 'Hamstring Stretch', description: 'Posterior chain flexibility' },
            { name: 'Hip Flexor Stretch', description: 'Hip mobility' },
            { name: 'Shoulder Stretch', description: 'Upper body flexibility' },
            { name: 'Spinal Twist', description: 'Spinal mobility' }
        ],
        'general-fitness': [
            { name: 'Push-ups', description: 'Upper body strength' },
            { name: 'Squats', description: 'Lower body strength' },
            { name: 'Plank', description: 'Core stability' },
            { name: 'Lunges', description: 'Leg strength and balance' },
            { name: 'Burpees', description: 'Full-body conditioning' }
        ]
    };
    
    return fallbackExercises[fitnessGoal] || fallbackExercises['general-fitness'];
}

// ==================== CALENDAR ====================

let currentCalendarDate = new Date();

/**
 * Initialize calendar
 */
function initCalendar() {
    const prevBtn = document.getElementById('prev-month');
    const nextBtn = document.getElementById('next-month');
    
    prevBtn.addEventListener('click', () => {
        currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
        renderCalendar();
    });
    
    nextBtn.addEventListener('click', () => {
        currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
        renderCalendar();
    });
    
    renderCalendar();
}

/**
 * Render calendar
 */
function renderCalendar() {
    const container = document.getElementById('calendar-container');
    const monthYear = document.getElementById('current-month-year');
    
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    
    monthYear.textContent = currentCalendarDate.toLocaleDateString('en-US', { 
        month: 'long', 
        year: 'numeric' 
    });
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    let html = dayNames.map(day => 
        `<div class="calendar-day-header">${day}</div>`
    ).join('');
    
    // Empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
        html += '<div class="calendar-day other-month"></div>';
    }
    
    // Get all sessions
    const sessions = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    const allSessions = sessions ? JSON.parse(sessions) : [];
    
    // Days of the month
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dateString = date.toISOString().split('T')[0];
        const daySessions = allSessions.filter(s => s.date === dateString);
        
        const isToday = date.toDateString() === today.toDateString();
        const hasSession = daySessions.length > 0;
        
        html += `
            <div class="calendar-day ${isToday ? 'today' : ''} ${hasSession ? 'has-session' : ''}" 
                 data-date="${dateString}"
                 onclick="viewCalendarDay('${dateString}')">
                ${day}
                ${hasSession ? `<div class="calendar-sessions">${daySessions.length} session(s)</div>` : ''}
            </div>
        `;
    }
    
    container.innerHTML = html;
}

/**
 * View calendar day
 */
function viewCalendarDay(dateString) {
    const sessions = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    const allSessions = sessions ? JSON.parse(sessions) : [];
    const daySessions = allSessions.filter(s => s.date === dateString);
    
    if (daySessions.length > 0) {
        const clients = getClients();
        const sessionInfo = daySessions.map(s => {
            const client = clients.find(c => c.id === s.clientId);
            return `${client ? client.name : 'Unknown'}: ${s.exerciseType}`;
        }).join('\n');
        
        alert(`Sessions on ${formatDate(dateString)}:\n\n${sessionInfo}`);
    } else {
        alert(`No sessions scheduled for ${formatDate(dateString)}`);
    }
}

// ==================== DASHBOARD ====================

/**
 * Initialize dashboard
 */
function initDashboard() {
    updateDashboardStats();
    renderDashboardCharts();
}

/**
 * Update dashboard statistics
 */
function updateDashboardStats() {
    const clients = getClients();
    const sessions = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    const allSessions = sessions ? JSON.parse(sessions) : [];
    
    const today = new Date();
    const upcomingSessions = allSessions.filter(s => {
        const sessionDate = new Date(s.date);
        return sessionDate >= today;
    });
    
    const goals = clients.filter(c => c.fitnessGoal).length;
    
    document.getElementById('total-clients').textContent = clients.length;
    document.getElementById('upcoming-sessions').textContent = upcomingSessions.length;
    document.getElementById('active-goals').textContent = goals;
    document.getElementById('recent-activities').textContent = allSessions.length;
}

/**
 * Render dashboard charts
 */
function renderDashboardCharts() {
    const clients = getClients();
    const sessions = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    const allSessions = sessions ? JSON.parse(sessions) : [];
    
    // Goals distribution
    const goalsCount = {};
    clients.forEach(client => {
        const goal = client.fitnessGoal || 'unknown';
        goalsCount[goal] = (goalsCount[goal] || 0) + 1;
    });
    
    const goalsChart = document.getElementById('goals-chart');
    if (goalsChart) {
        goalsChart.innerHTML = `
            <div style="display: flex; flex-direction: column; gap: 0.5rem; margin-top: 1rem;">
                ${Object.entries(goalsCount).map(([goal, count]) => {
                    const percentage = (count / clients.length) * 100 || 0;
                    return `
                        <div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem;">
                                <span>${formatGoal(goal)}</span>
                                <span>${count} (${percentage.toFixed(1)}%)</span>
                            </div>
                            <div style="background: var(--light-color); height: 20px; border-radius: 10px; overflow: hidden;">
                                <div style="background: var(--primary-color); height: 100%; width: ${percentage}%; transition: width 0.3s ease;"></div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }
    
    // Recent workouts chart
    const workoutsChart = document.getElementById('workouts-chart');
    if (workoutsChart && allSessions.length > 0) {
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateString = date.toISOString().split('T')[0];
            const count = allSessions.filter(s => s.date === dateString).length;
            last7Days.push({ date: dateString, count });
        }
        
        const maxCount = Math.max(...last7Days.map(d => d.count), 1);
        
        workoutsChart.innerHTML = `
            <div style="display: flex; align-items: flex-end; gap: 5px; height: 200px; margin-top: 1rem;">
                ${last7Days.map(d => {
                    const height = (d.count / maxCount) * 100;
                    return `
                        <div style="flex: 1; display: flex; flex-direction: column; align-items: center;">
                            <div style="background: var(--success-color); width: 100%; height: ${height}%; border-radius: 4px 4px 0 0; min-height: ${d.count > 0 ? '10px' : '0'};"></div>
                            <div style="font-size: 0.7rem; margin-top: 0.5rem;">${formatDate(d.date).split(' ')[0]}</div>
                            <div style="font-size: 0.7rem; font-weight: bold;">${d.count}</div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }
}

// ==================== PAGE NAVIGATION ====================

/**
 * Show specific page
 */
function showPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Remove active class from all nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected page
    const pageElement = document.getElementById(`${pageName}-page`);
    if (pageElement) {
        pageElement.classList.add('active');
    }
    
    // Activate corresponding nav button
    const navBtn = document.querySelector(`[data-page="${pageName}"]`);
    if (navBtn) {
        navBtn.classList.add('active');
    }
    
    // Initialize page-specific features
    if (pageName === 'calendar') {
        renderCalendar();
    } else if (pageName === 'dashboard') {
        initDashboard();
    } else if (pageName === 'list') {
        renderClientList();
    }
}

/**
 * Initialize navigation
 */
function initNavigation() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const page = btn.getAttribute('data-page');
            showPage(page);
        });
    });
    
    // Back to list button
    const backBtn = document.getElementById('back-to-list');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            showPage('list');
        });
    }
}

// ==================== SEARCH FUNCTIONALITY ====================

/**
 * Initialize search
 */
function initSearch() {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    
    const performSearch = () => {
        const query = searchInput.value.trim();
        const results = searchClients(query);
        renderClientList(results);
    };
    
    searchInput.addEventListener('input', performSearch);
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
}

// ==================== MODAL ====================

/**
 * Show modal
 */
function showModal(message, onConfirm) {
    const modal = document.getElementById('modal');
    const modalMessage = document.getElementById('modal-message');
    const confirmBtn = document.getElementById('modal-confirm');
    const cancelBtn = document.getElementById('modal-cancel');
    const closeBtn = document.querySelector('.close-modal');
    
    modalMessage.textContent = message;
    modal.classList.add('active');
    
    const closeModal = () => {
        modal.classList.remove('active');
    };
    
    confirmBtn.onclick = () => {
        if (onConfirm) onConfirm();
        closeModal();
    };
    
    cancelBtn.onclick = closeModal;
    closeBtn.onclick = closeModal;
    
    modal.onclick = (e) => {
        if (e.target === modal) {
            closeModal();
        }
    };
}

// ==================== NOTIFICATIONS ====================

/**
 * Show notification
 */
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? 'var(--success-color)' : type === 'error' ? 'var(--danger-color)' : 'var(--primary-color)'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: var(--shadow-lg);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// ==================== EVENT DELEGATION FOR DYNAMIC CONTENT ====================

/**
 * Initialize event delegation for dynamically created content
 */
function initEventDelegation() {
    document.addEventListener('submit', async (e) => {
        // Handle progress form submissions
        if (e.target.id && e.target.id.startsWith('progress-form-')) {
            e.preventDefault();
            const clientId = e.target.id.replace('progress-form-', '');
            
            const sessionData = {
                clientId,
                date: document.getElementById(`session-date-${clientId}`).value,
                exerciseType: document.getElementById(`exercise-type-${clientId}`).value,
                reps: parseInt(document.getElementById(`exercise-reps-${clientId}`).value),
                weight: parseFloat(document.getElementById(`exercise-weight-${clientId}`).value)
            };
            
            saveSession(sessionData);
            showNotification('Workout session logged successfully!', 'success');
            
            const client = getClientById(clientId);
            if (client) {
                renderClientDetail(client);
            }
        }
        
        // Handle note form submissions
        if (e.target.id && e.target.id.startsWith('note-form-')) {
            e.preventDefault();
            const clientId = e.target.id.replace('note-form-', '');
            const noteText = document.getElementById(`note-text-${clientId}`).value.trim();
            
            if (noteText) {
                saveNote({
                    clientId,
                    text: noteText
                });
                
                document.getElementById(`note-text-${clientId}`).value = '';
                showNotification('Note added successfully!', 'success');
                
                const client = getClientById(clientId);
                if (client) {
                    renderClientDetail(client);
                }
            }
        }
        
        // Handle attachment form submissions
        if (e.target.id && e.target.id.startsWith('attachment-form-')) {
            e.preventDefault();
            const clientId = e.target.id.replace('attachment-form-', '');
            const fileInput = document.getElementById(`attachment-file-${clientId}`);
            const file = fileInput.files[0];
            
            if (file) {
                try {
                    await saveAttachment({
                        clientId,
                        file,
                        fileName: file.name,
                        fileType: file.type
                    });
                    
                    fileInput.value = '';
                    showNotification('Attachment uploaded successfully!', 'success');
                    
                    const client = getClientById(clientId);
                    if (client) {
                        renderClientDetail(client);
                    }
                } catch (error) {
                    console.error('Error uploading attachment:', error);
                    showNotification('Error uploading attachment', 'error');
                }
            }
        }
    });
}

// ==================== INITIALIZATION ====================

/**
 * Initialize application
 */
function init() {
    initStorage();
    initForm();
    initNavigation();
    initSearch();
    initCalendar();
    initEventDelegation();
    
    // Show list page by default
    showPage('list');
    renderClientList();
}

// Start the application when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Make functions globally available for onclick handlers
window.viewClient = viewClient;
window.editClient = editClient;
window.confirmDeleteClient = confirmDeleteClient;
window.viewCalendarDay = viewCalendarDay;
window.createWorkoutPlan = createWorkoutPlan;
window.editWorkoutPlan = editWorkoutPlan;

