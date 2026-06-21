const ScreenManager = (() => {
    function renderScreensSection() {
        const container = document.getElementById('screensContent');
        const screens = Storage.getScreens();

        let html = '<div class="analytics-grid">';

        screens.forEach(screen => {
            const shows = Storage.getShowsByScreen(screen.id);
            const todayShows = shows.filter(s => {
                const showDate = new Date(s.startTime).toDateString();
                return showDate === new Date().toDateString();
            });

            const totalOccupancy = todayShows.length > 0 
                ? Math.round(todayShows.reduce((sum, s) => sum + (s.occupancy || 0), 0) / todayShows.length)
                : 0;

            html += `
                <div class="card">
                    <div class="card-header">
                        <div>
                            <div class="card-title">${screen.name}</div>
                            <div class="card-subtitle">${screen.type} • ${screen.seatingType || 'Normal'} • ${screen.capacity} seats</div>
                        </div>
                        <div style="text-align: right;">
                            ${screen.maintenanceMode ? '<span class="badge badge-warning">🔧 Maintenance</span>' : '<span class="badge badge-success">✓ Operational</span>'}
                        </div>
                    </div>
                    <div class="card-body">
                        <div style="display: grid; gap: 8px; margin-bottom: 12px;">
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <span style="font-size: 12px; color: var(--text-tertiary);">Capacity</span>
                                <span style="font-weight: 600; color: var(--primary);">${screen.capacity} seats</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <span style="font-size: 12px; color: var(--text-tertiary);">Today's Shows</span>
                                <span style="font-weight: 600;">${todayShows.length}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <span style="font-size: 12px; color: var(--text-tertiary);">Avg Occupancy</span>
                                <span style="font-weight: 600; color: var(--success);">${totalOccupancy}%</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <span style="font-size: 12px; color: var(--text-tertiary);">Formats</span>
                                <span style="font-size: 11px;">${screen.formats.join(', ')}</span>
                            </div>
                        </div>
                    </div>
                    <div class="card-footer">
                        <button class="btn btn-sm btn-primary edit-screen" data-id="${screen.id}">✏️ Edit</button>
                        <button class="btn btn-sm ${screen.maintenanceMode ? 'btn-success' : 'btn-warning'} toggle-maintenance" data-id="${screen.id}">
                            ${screen.maintenanceMode ? '✓ Resume' : '🔧 Maintain'}
                        </button>
                        <button class="btn btn-sm btn-danger delete-screen" data-id="${screen.id}">🗑️ Delete</button>
                    </div>
                </div>
            `;
        });

        html += '</div>';
        container.innerHTML = html;
        attachScreenEventListeners();
    }

    function openAddScreenModal() {
        const body = document.getElementById('screenModalBody');
        const title = document.getElementById('screenModalTitle');

        title.textContent = 'Add New Screen';

        body.innerHTML = `
            <div class="form-group">
                <label class="form-label">Screen Name *</label>
                <input type="text" class="form-control" id="screenName" placeholder="e.g., Screen 1" required>
            </div>
            <div class="form-group">
                <label class="form-label">Capacity (seats) *</label>
                <input type="number" class="form-control" id="screenCapacity" min="1" value="100" required>
            </div>
            <div class="form-group">
                <label class="form-label">Screen Type *</label>
                <select class="form-control" id="screenType" required>
                    <option value="">Select Type</option>
                    <option value="Premium">Premium</option>
                    <option value="XL">XL</option>
                    <option value="Standard">Standard</option>
                    <option value="Compact">Compact</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Seating Type *</label>
                <select class="form-control" id="seatingType" required>
                    <option value="">Select Seating</option>
                    <option value="Normal">Normal Seats</option>
                    <option value="Recliner">Recliner Seats</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Supported Formats *</label>
                <div class="form-checkbox-group">
                    <div class="checkbox-item">
                        <input type="checkbox" id="supports2D" value="2D" checked>
                        <label for="supports2D">2D</label>
                    </div>
                    <div class="checkbox-item">
                        <input type="checkbox" id="supports3D" value="3D">
                        <label for="supports3D">3D</label>
                    </div>
                    <div class="checkbox-item">
                        <input type="checkbox" id="supportsIMAX" value="IMAX">
                        <label for="supportsIMAX">IMAX</label>
                    </div>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Opening Time (HH:MM) *</label>
                <input type="time" class="form-control" id="screenOpeningTime" value="09:00" required>
            </div>
            <div class="form-group">
                <label class="form-label">Closing Time (HH:MM) *</label>
                <input type="time" class="form-control" id="screenClosingTime" value="23:00" required>
            </div>
            <div class="form-group">
                <label class="form-label">Cleaning Buffer (minutes)</label>
                <input type="number" class="form-control" id="screenCleaningBuffer" min="0" value="15">
            </div>
        `;

        document.getElementById('saveScreenBtn').textContent = 'Add Screen';
        document.getElementById('saveScreenBtn').onclick = saveScreen;
        Utils.openModal('screenModal');
    }

    function saveScreen() {
        const name = document.getElementById('screenName').value.trim();
        const capacity = parseInt(document.getElementById('screenCapacity').value);
        const type = document.getElementById('screenType').value;
        const seatingType = document.getElementById('seatingType').value;
        const openingTime = document.getElementById('screenOpeningTime').value;
        const closingTime = document.getElementById('screenClosingTime').value;
        const cleaningBuffer = parseInt(document.getElementById('screenCleaningBuffer').value) || 15;

        if (!name || !capacity || !type || !seatingType || !openingTime || !closingTime) {
            Utils.showToast('Please fill all required fields', 'error');
            return;
        }

        const formats = [];
        document.querySelectorAll('input[type="checkbox"]:checked').forEach(cb => {
            if (cb.id.startsWith('supports')) {
                formats.push(cb.value);
            }
        });

        if (formats.length === 0) {
            Utils.showToast('Select at least one format', 'error');
            return;
        }

        const screen = {
            name,
            capacity,
            type,
            seatingType,
            formats,
            openingTime,
            closingTime,
            cleaningBuffer,
            maintenanceMode: false,
        };

        Storage.addScreen(screen);
        Utils.showToast('Screen added successfully', 'success');
        Utils.closeModal('screenModal');
        renderScreensSection();
    }

    function editScreen(screenId) {
        const screen = Storage.getScreenById(screenId);
        if (!screen) return;

        const body = document.getElementById('screenModalBody');
        const title = document.getElementById('screenModalTitle');

        title.textContent = 'Edit Screen';

        body.innerHTML = `
            <input type="hidden" id="screenId" value="${screenId}">
            <div class="form-group">
                <label class="form-label">Screen Name *</label>
                <input type="text" class="form-control" id="screenName" value="${screen.name}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Capacity (seats) *</label>
                <input type="number" class="form-control" id="screenCapacity" min="1" value="${screen.capacity}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Screen Type *</label>
                <select class="form-control" id="screenType" required>
                    <option value="Premium" ${screen.type === 'Premium' ? 'selected' : ''}>Premium</option>
                    <option value="XL" ${screen.type === 'XL' ? 'selected' : ''}>XL</option>
                    <option value="Standard" ${screen.type === 'Standard' ? 'selected' : ''}>Standard</option>
                    <option value="Compact" ${screen.type === 'Compact' ? 'selected' : ''}>Compact</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Seating Type *</label>
                <select class="form-control" id="seatingType" required>
                    <option value="Normal" ${screen.seatingType === 'Normal' ? 'selected' : ''}>Normal Seats</option>
                    <option value="Recliner" ${screen.seatingType === 'Recliner' ? 'selected' : ''}>Recliner Seats</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Supported Formats *</label>
                <div class="form-checkbox-group">
                    <div class="checkbox-item">
                        <input type="checkbox" id="supports2D" value="2D" ${screen.formats.includes('2D') ? 'checked' : ''}>
                        <label for="supports2D">2D</label>
                    </div>
                    <div class="checkbox-item">
                        <input type="checkbox" id="supports3D" value="3D" ${screen.formats.includes('3D') ? 'checked' : ''}>
                        <label for="supports3D">3D</label>
                    </div>
                    <div class="checkbox-item">
                        <input type="checkbox" id="supportsIMAX" value="IMAX" ${screen.formats.includes('IMAX') ? 'checked' : ''}>
                        <label for="supportsIMAX">IMAX</label>
                    </div>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Opening Time (HH:MM) *</label>
                <input type="time" class="form-control" id="screenOpeningTime" value="${screen.openingTime}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Closing Time (HH:MM) *</label>
                <input type="time" class="form-control" id="screenClosingTime" value="${screen.closingTime}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Cleaning Buffer (minutes)</label>
                <input type="number" class="form-control" id="screenCleaningBuffer" min="0" value="${screen.cleaningBuffer}">
            </div>
        `;

        document.getElementById('saveScreenBtn').textContent = 'Update Screen';
        document.getElementById('saveScreenBtn').onclick = updateScreen;
        Utils.openModal('screenModal');
    }

    function updateScreen() {
        const screenId = parseInt(document.getElementById('screenId').value);
        const name = document.getElementById('screenName').value.trim();
        const capacity = parseInt(document.getElementById('screenCapacity').value);
        const type = document.getElementById('screenType').value;
        const seatingType = document.getElementById('seatingType').value;
        const openingTime = document.getElementById('screenOpeningTime').value;
        const closingTime = document.getElementById('screenClosingTime').value;
        const cleaningBuffer = parseInt(document.getElementById('screenCleaningBuffer').value) || 15;

        if (!name || !capacity || !type || !seatingType || !openingTime || !closingTime) {
            Utils.showToast('Please fill all required fields', 'error');
            return;
        }

        const formats = [];
        document.querySelectorAll('input[type="checkbox"]:checked').forEach(cb => {
            if (cb.id.startsWith('supports')) {
                formats.push(cb.value);
            }
        });

        if (formats.length === 0) {
            Utils.showToast('Select at least one format', 'error');
            return;
        }

        Storage.updateScreen(screenId, {
            name,
            capacity,
            type,
            seatingType,
            formats,
            openingTime,
            closingTime,
            cleaningBuffer,
        });

        Utils.showToast('Screen updated successfully', 'success');
        Utils.closeModal('screenModal');
        renderScreensSection();
    }

    function deleteScreen(screenId) {
        const shows = Storage.getShowsByScreen(screenId);
        if (shows.length > 0) {
            Utils.showToast(`Cannot delete screen with ${shows.length} shows scheduled`, 'error');
            return;
        }

        if (confirm('Are you sure you want to delete this screen?')) {
            Storage.deleteScreen(screenId);
            Utils.showToast('Screen deleted successfully', 'success');
            renderScreensSection();
        }
    }

    function toggleMaintenance(screenId) {
        const screen = Storage.getScreenById(screenId);
        if (screen) {
            Storage.updateScreen(screenId, { maintenanceMode: !screen.maintenanceMode });
            const status = screen.maintenanceMode ? 'resumed' : 'set to maintenance';
            Utils.showToast(`Screen ${status} successfully`, 'success');
            renderScreensSection();
        }
    }

    function attachScreenEventListeners() {
        document.getElementById('addScreenBtn').addEventListener('click', openAddScreenModal);
        document.getElementById('saveScreenBtn').addEventListener('click', saveScreen);
        document.getElementById('cancelScreenBtn').addEventListener('click', () => {
            Utils.closeModal('screenModal');
        });

        document.getElementById('closeScreenModal').addEventListener('click', () => {
            Utils.closeModal('screenModal');
        });

        document.querySelectorAll('.edit-screen').forEach(btn => {
            btn.addEventListener('click', () => editScreen(parseInt(btn.dataset.id)));
        });

        document.querySelectorAll('.delete-screen').forEach(btn => {
            btn.addEventListener('click', () => deleteScreen(parseInt(btn.dataset.id)));
        });

        document.querySelectorAll('.toggle-maintenance').forEach(btn => {
            btn.addEventListener('click', () => toggleMaintenance(parseInt(btn.dataset.id)));
        });
    }

    return {
        renderScreensSection,
    };
})();
