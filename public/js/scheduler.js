const Scheduler = (() => {
    function renderSchedulerSection(selectedDate = null) {
        const container = document.getElementById('schedulerContent');
        const shows = Storage.getShows();
        const movies = Storage.getMovies();
        const screens = Storage.getScreens();

        // Get selected date from input or use today
        const dateInput = document.getElementById('schedulerDate');
        const dateStr = selectedDate || (dateInput ? dateInput.value : Utils.getCurrentDate());
        const selectedDateObj = new Date(dateStr + 'T00:00:00');

        const filteredShows = shows.filter(s => {
            const showDate = new Date(s.startTime).toDateString();
            return showDate === selectedDateObj.toDateString();
        });

        const todayShows = filteredShows;

        let html = `
            <div class="scheduler-controls">
                <div class="control-group">
                    <label class="control-label">Date</label>
                    <input type="date" id="schedulerDate" class="control-input" value="${Utils.getCurrentDate()}">
                </div>
                <div class="control-group">
                    <label class="control-label">Movie</label>
                    <select id="schedulerMovie" class="control-select">
                        <option value="">Select Movie</option>
                        ${movies.map(m => `<option value="${m.id}">${m.name}</option>`).join('')}
                    </select>
                </div>
                <div class="control-group">
                    <label class="control-label">Screen</label>
                    <select id="schedulerScreen" class="control-select">
                        <option value="">Select Screen</option>
                        ${screens.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
                    </select>
                </div>
                <div class="scheduler-actions">
                    <button class="btn btn-primary" id="addShowBtn">+ Add Show</button>
                </div>
            </div>

            <div class="schedule-summary">
                <div class="summary-item">
                    <div class="summary-label">Total Shows</div>
                    <div class="summary-value">${todayShows.length}</div>
                </div>
                <div class="summary-item">
                    <div class="summary-label">Active Screens</div>
                    <div class="summary-value">${new Set(todayShows.map(s => s.screenId)).size}</div>
                </div>
                <div class="summary-item">
                    <div class="summary-label">Avg Occupancy</div>
                    <div class="summary-value">${todayShows.length > 0 ? Math.round(todayShows.reduce((sum, s) => sum + (s.occupancy || 0), 0) / todayShows.length) : 0}%</div>
                </div>
                <div class="summary-item">
                    <div class="summary-label">Conflicts</div>
                    <div class="summary-value" style="color: var(--danger);">${detectConflicts(todayShows).length}</div>
                </div>
            </div>

            ${renderShowsList(todayShows, movies, screens)}
        `;

        container.innerHTML = html;
        attachSchedulerEventListeners();
    }

    function renderShowsList(todayShows, movies, screens) {
        if (todayShows.length === 0) {
            return `
                <div class="empty-state">
                    <div class="empty-icon">📅</div>
                    <h3 class="empty-title">No Shows Today</h3>
                    <p class="empty-description">Add shows for today to get started.</p>
                </div>
            `;
        }

        const sorted = [...todayShows].sort((a, b) => {
            const aTime = Utils.timeToMinutes(Utils.getTimeFromDateTime(a.startTime));
            const bTime = Utils.timeToMinutes(Utils.getTimeFromDateTime(b.startTime));
            return aTime - bTime;
        });

        let html = `
            <div class="shows-management">
                <div class="shows-header">
                    <div>Movie</div>
                    <div>Screen</div>
                    <div>Time Range</div>
                    <div>Occupancy</div>
                    <div>Status</div>
                    <div>Actions</div>
                </div>
                <div class="shows-body">
        `;

        const conflicts = detectConflicts(todayShows);

        sorted.forEach(show => {
            const movie = movies.find(m => m.id === show.movieId);
            const screen = screens.find(s => s.id === show.screenId);
            const isConflict = conflicts.some(c => c.showId === show.id);

            const startTime = Utils.getTimeFromDateTime(show.startTime);
            const endTime = Utils.getTimeFromDateTime(show.endTime);

            html += `
                <div class="show-entry ${isConflict ? 'conflict' : ''}">
                    <div>
                        <div class="show-movie">${movie?.name || 'Unknown'}</div>
                        <div class="show-movie-meta">${movie?.runtime || 0}m • ${movie?.language || ''}</div>
                    </div>
                    <div class="show-screen">${screen?.name || 'Unknown'}</div>
                    <div class="show-time-range">${startTime} - ${endTime}</div>
                    <div class="show-occupancy-bar">
                        <div class="occupancy-meter">
                            <div class="occupancy-meter-fill" style="width: ${show.occupancy || 0}%"></div>
                        </div>
                        <div class="occupancy-percent">${show.occupancy || 0}%</div>
                    </div>
                    <div>
                        ${isConflict ? `<div class="show-conflict">⚠️ Conflict</div>` : `<span class="show-status-indicator ${show.status || 'scheduled'}"></span> ${show.status || 'Scheduled'}`}
                    </div>
                    <div class="show-entry-actions">
                        <button class="btn btn-sm btn-primary edit-show" data-id="${show.id}">✏️</button>
                        <button class="btn btn-sm btn-danger delete-show" data-id="${show.id}">🗑️</button>
                    </div>
                </div>
            `;
        });

        html += `</div></div>`;
        return html;
    }

    function detectConflicts(shows) {
        const conflicts = [];

        for (let i = 0; i < shows.length; i++) {
            for (let j = i + 1; j < shows.length; j++) {
                const show1 = shows[i];
                const show2 = shows[j];

                if (show1.screenId === show2.screenId) {
                    const s1Start = new Date(show1.startTime);
                    const s1End = new Date(show1.endTime);
                    const s2Start = new Date(show2.startTime);
                    const s2End = new Date(show2.endTime);

                    if ((s1Start < s2End && s2Start < s1End)) {
                        conflicts.push({
                            showId: show1.id,
                            conflictWith: show2.id,
                            show1: show1,
                            show2: show2,
                        });
                    }
                }
            }
        }

        return conflicts;
    }

    function openAddShowModal() {
        const movieId = document.getElementById('schedulerMovie').value;
        const screenId = document.getElementById('schedulerScreen').value;
        const date = document.getElementById('schedulerDate').value;

        if (!movieId || !screenId || !date) {
            Utils.showToast('Please select movie, screen, and date', 'error');
            return;
        }

        const movie = Storage.getMovieById(parseInt(movieId));
        const screen = Storage.getScreenById(parseInt(screenId));

        if (!movie || !screen) {
            Utils.showToast('Invalid movie or screen selection', 'error');
            return;
        }

        const body = document.getElementById('showModalBody');
        const title = document.getElementById('showModalTitle');

        title.textContent = 'Add Show';

        body.innerHTML = `
            <input type="hidden" id="movieId" value="${movieId}">
            <input type="hidden" id="screenId" value="${screenId}">
            <input type="hidden" id="showDate" value="${date}">
            
            <div class="form-group">
                <label class="form-label">Movie</label>
                <div style="padding: 10px; background-color: var(--bg-secondary); border-radius: var(--radius-xs);">
                    <strong>${movie.name}</strong> • ${movie.runtime}m
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Screen</label>
                <div style="padding: 10px; background-color: var(--bg-secondary); border-radius: var(--radius-xs);">
                    <strong>${screen.name}</strong> • ${screen.capacity} seats
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Start Time *</label>
                <input type="time" class="form-control" id="showStartTime" required>
            </div>
            <div class="form-group">
                <label class="form-label">Format *</label>
                <select class="form-control" id="showFormat" required>
                    <option value="">Select Format</option>
                    ${movie.formats.map(f => `<option value="${f}" ${f === '2D' ? 'selected' : ''}>${f}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Occupancy (%)</label>
                <input type="number" class="form-control" id="showOccupancy" min="0" max="100" value="${movie.expectedOccupancy || 70}">
            </div>
            <div class="form-group">
                <label class="form-label">Language *</label>
                <select class="form-control" id="showLanguage" required>
                    <option value="${movie.language}" selected>${movie.language}</option>
                </select>
            </div>
        `;

        document.getElementById('saveShowBtn').textContent = 'Add Show';
        document.getElementById('saveShowBtn').onclick = saveShow;
        Utils.openModal('showModal');
    }

    function saveShow() {
        const movieId = parseInt(document.getElementById('movieId').value);
        const screenId = parseInt(document.getElementById('screenId').value);
        const date = document.getElementById('showDate').value;
        const startTime = document.getElementById('showStartTime').value;
        const format = document.getElementById('showFormat').value;
        const occupancy = parseInt(document.getElementById('showOccupancy').value);
        const language = document.getElementById('showLanguage').value;

        if (!startTime || !format || !language) {
            Utils.showToast('Please fill all required fields', 'error');
            return;
        }

        const movie = Storage.getMovieById(movieId);
        if (!movie) {
            Utils.showToast('Invalid movie', 'error');
            return;
        }

        const startDateTime = new Date(`${date}T${startTime}`);
        const endDateTime = Utils.addMinutes(startDateTime, movie.runtime + 15);

        const show = {
            movieId,
            screenId,
            startTime: startDateTime.toISOString(),
            endTime: endDateTime.toISOString(),
            format,
            language,
            occupancy,
            status: 'Scheduled',
        };

        Storage.addShow(show);
        Utils.showToast('Show added successfully', 'success');
        Utils.closeModal('showModal');
        renderSchedulerSection();
    }

    function editShow(showId) {
        const show = Storage.getShowById(showId);
        if (!show) return;

        const movie = Storage.getMovieById(show.movieId);
        const screen = Storage.getScreenById(show.screenId);

        const body = document.getElementById('showModalBody');
        const title = document.getElementById('showModalTitle');

        title.textContent = 'Edit Show';

        const startTime = Utils.getTimeFromDateTime(show.startTime);

        body.innerHTML = `
            <input type="hidden" id="showId" value="${showId}">
            <input type="hidden" id="movieId" value="${show.movieId}">
            <input type="hidden" id="screenId" value="${show.screenId}">
            
            <div class="form-group">
                <label class="form-label">Movie</label>
                <div style="padding: 10px; background-color: var(--bg-secondary); border-radius: var(--radius-xs);">
                    <strong>${movie?.name}</strong> • ${movie?.runtime}m
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Screen</label>
                <div style="padding: 10px; background-color: var(--bg-secondary); border-radius: var(--radius-xs);">
                    <strong>${screen?.name}</strong> • ${screen?.capacity} seats
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Start Time *</label>
                <input type="time" class="form-control" id="showStartTime" value="${startTime}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Format *</label>
                <select class="form-control" id="showFormat" required>
                    ${movie?.formats.map(f => `<option value="${f}" ${f === show.format ? 'selected' : ''}>${f}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Occupancy (%)</label>
                <input type="number" class="form-control" id="showOccupancy" min="0" max="100" value="${show.occupancy || 70}">
            </div>
            <div class="form-group">
                <label class="form-label">Language</label>
                <input type="text" class="form-control" id="showLanguage" value="${show.language}" disabled>
            </div>
        `;

        document.getElementById('saveShowBtn').textContent = 'Update Show';
        document.getElementById('saveShowBtn').onclick = updateShow;
        Utils.openModal('showModal');
    }

    function updateShow() {
        const showId = parseInt(document.getElementById('showId').value);
        const startTime = document.getElementById('showStartTime').value;
        const format = document.getElementById('showFormat').value;
        const occupancy = parseInt(document.getElementById('showOccupancy').value);

        if (!startTime || !format) {
            Utils.showToast('Please fill all required fields', 'error');
            return;
        }

        const show = Storage.getShowById(showId);
        const movie = Storage.getMovieById(show.movieId);

        const date = Utils.getDateString(new Date(show.startTime));
        const startDateTime = new Date(`${date}T${startTime}`);
        const endDateTime = Utils.addMinutes(startDateTime, movie.runtime + 15);

        Storage.updateShow(showId, {
            startTime: startDateTime.toISOString(),
            endTime: endDateTime.toISOString(),
            format,
            occupancy,
        });

        Utils.showToast('Show updated successfully', 'success');
        Utils.closeModal('showModal');
        renderSchedulerSection();
    }

    function deleteShow(showId) {
        if (confirm('Are you sure you want to delete this show?')) {
            Storage.deleteShow(showId);
            Utils.showToast('Show deleted successfully', 'success');
            renderSchedulerSection();
        }
    }

    function attachSchedulerEventListeners() {
        document.getElementById('addShowBtn').addEventListener('click', openAddShowModal);
        document.getElementById('saveShowBtn').addEventListener('click', saveShow);
        document.getElementById('cancelShowBtn').addEventListener('click', () => {
            Utils.closeModal('showModal');
        });

        document.getElementById('closeShowModal').addEventListener('click', () => {
            Utils.closeModal('showModal');
        });

        document.getElementById('schedulerDate').addEventListener('change', (e) => {
            renderSchedulerSection(e.target.value);
        });

        document.querySelectorAll('.edit-show').forEach(btn => {
            btn.addEventListener('click', () => editShow(parseInt(btn.dataset.id)));
        });

        document.querySelectorAll('.delete-show').forEach(btn => {
            btn.addEventListener('click', () => deleteShow(parseInt(btn.dataset.id)));
        });
    }

    return {
        renderSchedulerSection,
    };
})();
