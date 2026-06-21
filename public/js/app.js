const App = (() => {
    const currentSection = {
        active: 'dashboard',
    };

    function init() {
        initEventListeners();
        updateClock();
        setInterval(updateClock, 1000);
        renderDashboard();
        DragDrop.initDragDrop();
        applyTheme();
        setupKeyboardShortcuts();
    }

    function initEventListeners() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.dataset.section;
                navigateToSection(section);
            });
        });

        document.getElementById('modalOverlay').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                Utils.closeAllModals();
            }
        });

        document.getElementById('themeToggle').addEventListener('click', toggleTheme);
        document.getElementById('notificationsBtn').addEventListener('click', toggleNotificationsPanel);

        document.getElementById('globalSearch').addEventListener('input', performGlobalSearch);
        document.getElementById('autoScheduleBtn').addEventListener('click', openAutoScheduleModal);
    }

    function navigateToSection(section) {
        document.querySelectorAll('.section-content').forEach(s => s.classList.remove('active'));
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));

        const sectionEl = document.getElementById(section);
        const navItem = document.querySelector(`[data-section="${section}"]`);

        if (sectionEl && navItem) {
            sectionEl.classList.add('active');
            navItem.classList.add('active');
            currentSection.active = section;

            switch (section) {
                case 'dashboard':
                    renderDashboard();
                    break;
                case 'movies':
                    MovieManager.renderMoviesSection();
                    break;
                case 'screens':
                    ScreenManager.renderScreensSection();
                    break;
                case 'scheduler':
                    Scheduler.renderSchedulerSection();
                    break;
                case 'timeline':
                    Timeline.renderTimelineSection();
                    break;
                case 'analytics':
                    Analytics.renderAnalyticsSection();
                    break;
                case 'reports':
                    renderReports();
                    break;
                case 'settings':
                    renderSettings();
                    break;
            }
        }
    }

    function renderDashboard() {
        const container = document.getElementById('dashboardContent');
        const shows = Storage.getShowsByDate(new Date());
        const movies = Storage.getMovies();
        const screens = Storage.getScreens();

        const todayStats = {
            totalMovies: new Set(shows.map(s => s.movieId)).size,
            totalShows: shows.length,
            runningScreens: new Set(shows.map(s => s.screenId)).size,
            averageOccupancy: shows.length > 0 ? Math.round(shows.reduce((sum, s) => sum + (s.occupancy || 0), 0) / shows.length) : 0,
            expectedRevenue: shows.reduce((sum, show) => {
                const screen = screens.find(s => s.id === show.screenId);
                const seatsBooked = Math.round((screen?.capacity || 0) * ((show.occupancy || 0) / 100));
                return sum + (seatsBooked * 150);
            }, 0),
        };

        let html = `
            <div class="stats-grid">
                <div class="stat-card blue">
                    <div class="stat-header">
                        <div class="stat-icon">🎬</div>
                        <div class="stat-trend up">↑ 12%</div>
                    </div>
                    <div class="stat-label">Today's Movies</div>
                    <div class="stat-value">${todayStats.totalMovies}</div>
                    <div class="stat-subtext">Active in schedule</div>
                </div>

                <div class="stat-card green">
                    <div class="stat-header">
                        <div class="stat-icon">▶️</div>
                        <div class="stat-trend up">↑ 8%</div>
                    </div>
                    <div class="stat-label">Today's Shows</div>
                    <div class="stat-value">${todayStats.totalShows}</div>
                    <div class="stat-subtext">Running & upcoming</div>
                </div>

                <div class="stat-card blue">
                    <div class="stat-header">
                        <div class="stat-icon">🎥</div>
                        <div class="stat-trend up">↑ 5%</div>
                    </div>
                    <div class="stat-label">Active Screens</div>
                    <div class="stat-value">${todayStats.runningScreens}/${screens.length}</div>
                    <div class="stat-subtext">In operation</div>
                </div>

                <div class="stat-card green">
                    <div class="stat-header">
                        <div class="stat-icon">👥</div>
                        <div class="stat-trend up">↑ 3%</div>
                    </div>
                    <div class="stat-label">Average Occupancy</div>
                    <div class="stat-value">${todayStats.averageOccupancy}%</div>
                    <div class="stat-subtext">Today's average</div>
                </div>

                <div class="stat-card warning">
                    <div class="stat-header">
                        <div class="stat-icon">💰</div>
                        <div class="stat-trend up">↑ 15%</div>
                    </div>
                    <div class="stat-label">Expected Revenue</div>
                    <div class="stat-value">₹${(todayStats.expectedRevenue / 1000).toFixed(0)}K</div>
                    <div class="stat-subtext">Today's projection</div>
                </div>

                <div class="stat-card danger">
                    <div class="stat-header">
                        <div class="stat-icon">📊</div>
                        <div class="stat-trend up">↑ 2%</div>
                    </div>
                    <div class="stat-label">Available Slots</div>
                    <div class="stat-value">${calculateAvailableSlots(shows, screens)}</div>
                    <div class="stat-subtext">Can be scheduled</div>
                </div>
            </div>

            <div class="dashboard-section">
                <div class="dashboard-section-header">
                    <h3 class="dashboard-section-title">Today's Shows</h3>
                    <a href="#" class="dashboard-section-action" onclick="document.querySelector('[data-section=\"scheduler\"]').click(); return false;">View All →</a>
                </div>
                ${renderTodayShows(shows, movies, screens)}
            </div>

            <div class="dashboard-section">
                <div class="dashboard-section-header">
                    <h3 class="dashboard-section-title">System Status</h3>
                </div>
                <div class="quick-stats">
                    <div class="quick-stat">
                        <div class="quick-stat-value">${movies.length}</div>
                        <div class="quick-stat-label">Total Movies</div>
                    </div>
                    <div class="quick-stat">
                        <div class="quick-stat-value">${shows.length}</div>
                        <div class="quick-stat-label">Total Shows</div>
                    </div>
                    <div class="quick-stat">
                        <div class="quick-stat-value">${screens.filter(s => !s.maintenanceMode).length}</div>
                        <div class="quick-stat-label">Screens Active</div>
                    </div>
                    <div class="quick-stat">
                        <div class="quick-stat-value">100%</div>
                        <div class="quick-stat-label">System Health</div>
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = html;
    }

    function renderTodayShows(shows, movies, screens) {
        if (shows.length === 0) {
            return `
                <div class="empty-state">
                    <div class="empty-icon">📅</div>
                    <h3 class="empty-title">No Shows Today</h3>
                    <p class="empty-description">Schedule shows for today to see them here.</p>
                </div>
            `;
        }

        const sorted = [...shows].sort((a, b) => {
            const aTime = Utils.timeToMinutes(Utils.getTimeFromDateTime(a.startTime));
            const bTime = Utils.timeToMinutes(Utils.getTimeFromDateTime(b.startTime));
            return aTime - bTime;
        }).slice(0, 5);

        let html = '<div class="shows-list">';
        sorted.forEach(show => {
            const movie = movies.find(m => m.id === show.movieId);
            const screen = screens.find(s => s.id === show.screenId);
            const startTime = Utils.getTimeFromDateTime(show.startTime);
            const endTime = Utils.getTimeFromDateTime(show.endTime);

            html += `
                <div class="show-item">
                    <div class="show-time">${startTime}</div>
                    <div class="show-details">
                        <div class="show-movie-name">${movie?.name}</div>
                        <div class="show-screen">${screen?.name} • ${show.format}</div>
                    </div>
                    <div class="show-status">
                        <div class="status-indicator live"></div>
                        <span>Live</span>
                    </div>
                    <div class="show-occupancy">
                        <div class="occupancy-bar">
                            <div class="occupancy-fill" style="width: ${show.occupancy || 0}%"></div>
                        </div>
                        <div class="occupancy-text">${show.occupancy || 0}% Full</div>
                    </div>
                    <div></div>
                </div>
            `;
        });

        html += '</div>';
        return html;
    }

    function calculateAvailableSlots(shows, screens) {
        const settings = Storage.getSettings();
        const openingMinutes = Utils.timeToMinutes(settings.openingTime);
        const closingMinutes = Utils.timeToMinutes(settings.closingTime);
        const dailyMinutes = closingMinutes - openingMinutes;
        const totalCapacity = screens.length * dailyMinutes;
        const usedMinutes = shows.reduce((sum, show) => {
            const movie = Storage.getMovieById(show.movieId);
            return sum + (movie?.runtime || 0) + 15;
        }, 0);
        return Math.max(0, Math.floor((totalCapacity - usedMinutes) / 120));
    }

    function renderReports() {
        const container = document.getElementById('reportsContent');

        let html = `
            <div class="export-options">
                <button class="export-btn" id="exportPdfBtn2">
                    <div class="export-icon">📄</div>
                    <div class="export-label">Export PDF</div>
                </button>
                <button class="export-btn" id="exportCsvBtn2">
                    <div class="export-icon">📊</div>
                    <div class="export-label">Export CSV</div>
                </button>
                <button class="export-btn" id="exportExcelBtn2">
                    <div class="export-icon">📈</div>
                    <div class="export-label">Export Excel</div>
                </button>
                <button class="export-btn" id="printBtn2">
                    <div class="export-icon">🖨️</div>
                    <div class="export-label">Print Report</div>
                </button>
            </div>

            <div class="chart-container">
                <h3 class="chart-title">System Report</h3>
                <div style="padding: 20px; background-color: var(--bg-secondary); border-radius: var(--radius); margin-top: 16px;">
                    <div style="display: grid; gap: 12px; font-size: 14px;">
                        <div style="display: flex; justify-content: space-between;">
                            <span>Generated:</span>
                            <strong>${new Date().toLocaleString()}</strong>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span>Theater:</span>
                            <strong>${Storage.getSettings().theaterName}</strong>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span>Total Movies:</span>
                            <strong>${Storage.getMovies().length}</strong>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span>Total Screens:</span>
                            <strong>${Storage.getScreens().length}</strong>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span>Total Shows:</span>
                            <strong>${Storage.getShows().length}</strong>
                        </div>
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = html;

        document.getElementById('exportPdfBtn2').addEventListener('click', () => {
            Utils.showToast('PDF export functionality would be implemented here', 'info');
        });

        document.getElementById('exportCsvBtn2').addEventListener('click', exportToCSV);
        document.getElementById('exportExcelBtn2').addEventListener('click', () => {
            Utils.showToast('Excel export functionality would be implemented here', 'info');
        });

        document.getElementById('printBtn2').addEventListener('click', () => {
            window.print();
        });
    }

    function exportToCSV() {
        const shows = Storage.getShows();
        const movies = Storage.getMovies();
        const screens = Storage.getScreens();

        const headers = ['Date', 'Time', 'Movie', 'Screen', 'Format', 'Language', 'Occupancy', 'Status'];
        const rows = shows.map(show => {
            const movie = movies.find(m => m.id === show.movieId);
            const screen = screens.find(s => s.id === show.screenId);
            const date = Utils.formatDate(show.startTime);
            const time = Utils.getTimeFromDateTime(show.startTime);
            return [
                date,
                time,
                movie?.name || '',
                screen?.name || '',
                show.format,
                show.language,
                show.occupancy,
                show.status || 'Scheduled',
            ];
        });

        Utils.downloadCSV(headers, rows, 'funcity-schedule.csv');
        Utils.showToast('CSV exported successfully', 'success');
    }

    function renderSettings() {
        const container = document.getElementById('settingsContent');
        const settings = Storage.getSettings();

        let html = `
            <div class="card" style="max-width: 600px;">
                <div class="card-title">Theater Settings</div>
                <div style="margin-top: 20px;">
                    <div class="form-group">
                        <label class="form-label">Theater Name</label>
                        <input type="text" class="form-control" id="settingTheaterName" value="${settings.theaterName}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Opening Time</label>
                        <input type="time" class="form-control" id="settingOpeningTime" value="${settings.openingTime}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Closing Time</label>
                        <input type="time" class="form-control" id="settingClosingTime" value="${settings.closingTime}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Default Cleaning Buffer (minutes)</label>
                        <input type="number" class="form-control" id="settingCleaningBuffer" value="${settings.cleaningBuffer}" min="0">
                    </div>
                </div>
                <div class="card-footer">
                    <button class="btn btn-secondary" onclick="location.reload()">Cancel</button>
                    <button class="btn btn-primary" id="saveSettingsBtn">💾 Save Settings</button>
                </div>
            </div>

            <div class="card" style="max-width: 600px; margin-top: 20px;">
                <div class="card-title">Data Management</div>
                <div style="margin-top: 16px; display: flex; gap: 12px;">
                    <button class="btn btn-secondary" id="exportDataBtn">📥 Export All Data</button>
                    <button class="btn btn-secondary" id="importDataBtn">📤 Import Data</button>
                    <button class="btn btn-danger" id="clearDataBtn">🗑️ Clear All Data</button>
                </div>
            </div>
        `;

        container.innerHTML = html;

        document.getElementById('saveSettingsBtn').addEventListener('click', () => {
            const theaterName = document.getElementById('settingTheaterName').value;
            const openingTime = document.getElementById('settingOpeningTime').value;
            const closingTime = document.getElementById('settingClosingTime').value;
            const cleaningBuffer = parseInt(document.getElementById('settingCleaningBuffer').value);

            Storage.setSettings({
                theaterName,
                openingTime,
                closingTime,
                cleaningBuffer,
                theme: Storage.getTheme(),
            });

            Utils.showToast('Settings saved successfully', 'success');
        });

        document.getElementById('exportDataBtn').addEventListener('click', () => {
            const data = Storage.exportData();
            Utils.downloadJSON(data, 'funcity-backup.json');
            Utils.showToast('Data exported successfully', 'success');
        });

        document.getElementById('clearDataBtn').addEventListener('click', () => {
            if (confirm('This will delete all data. Are you sure?')) {
                Storage.clear();
                Storage.init();
                Utils.showToast('All data cleared', 'success');
                location.reload();
            }
        });
    }

    function performGlobalSearch(e) {
        const query = e.target.value.toLowerCase();
        if (query.length < 2) return;

        const movies = Storage.getMovies().filter(m => m.name.toLowerCase().includes(query)).slice(0, 5);
        const screens = Storage.getScreens().filter(s => s.name.toLowerCase().includes(query)).slice(0, 5);

        if (movies.length > 0 || screens.length > 0) {
            Utils.showToast(`Found ${movies.length} movies and ${screens.length} screens`, 'info');
        }
    }

    function updateClock() {
        const clockEl = document.getElementById('currentTime');
        const dateEl = document.getElementById('currentDate');

        if (clockEl) {
            clockEl.textContent = Utils.getCurrentTime();
        }

        if (dateEl) {
            const today = new Date();
            const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            dateEl.textContent = days[today.getDay()] + ' - ' + Utils.formatDate(today);
        }
    }

    function toggleTheme() {
        const body = document.body;
        const themeIcon = document.getElementById('themeIcon');
        const isDark = body.classList.toggle('light-mode');

        const newTheme = isDark ? 'light' : 'dark';
        Storage.setTheme(newTheme);
        themeIcon.textContent = isDark ? '☀️' : '🌙';
    }

    function applyTheme() {
        const theme = Storage.getTheme();
        const body = document.body;
        const themeIcon = document.getElementById('themeIcon');

        if (theme === 'light') {
            body.classList.add('light-mode');
            themeIcon.textContent = '☀️';
        } else {
            body.classList.remove('light-mode');
            themeIcon.textContent = '🌙';
        }
    }

    function toggleNotificationsPanel() {
        const panel = document.getElementById('notificationsPanel');
        panel.classList.toggle('active');
    }

    function openAutoScheduleModal() {
        const body = document.getElementById('autoScheduleModalBody');

        body.innerHTML = `
            <div class="auto-schedule-form">
                <div class="form-section">
                    <div class="form-section-title">Select Movies</div>
                    <div class="checkbox-group">
                        ${Storage.getMovies().map(m => `
                            <div class="checkbox-item">
                                <input type="checkbox" class="scheduleMovie" value="${m.id}" checked>
                                <label>${m.name}</label>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="form-section">
                    <div class="form-section-title">Select Screens</div>
                    <div class="checkbox-group">
                        ${Storage.getScreens().filter(s => !s.maintenanceMode).map(s => `
                            <div class="checkbox-item">
                                <input type="checkbox" class="scheduleScreen" value="${s.id}" checked>
                                <label>${s.name}</label>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="form-section">
                    <div class="form-section-title">Schedule Date</div>
                    <input type="date" class="form-control" id="autoScheduleDate" value="${Utils.getCurrentDate()}">
                </div>
            </div>
        `;

        document.getElementById('generateScheduleBtn').onclick = generateAutoSchedule;
        Utils.openModal('autoScheduleModal');
    }

    function generateAutoSchedule() {
        const selectedMovies = Array.from(document.querySelectorAll('.scheduleMovie:checked')).map(cb => parseInt(cb.value));
        const selectedScreens = Array.from(document.querySelectorAll('.scheduleScreen:checked')).map(cb => parseInt(cb.value));
        const date = document.getElementById('autoScheduleDate').value;

        if (selectedMovies.length === 0 || selectedScreens.length === 0) {
            Utils.showToast('Select at least one movie and screen', 'error');
            return;
        }

        const settings = Storage.getSettings();
        const openingTime = Utils.timeToMinutes(settings.openingTime);
        let currentMinute = openingTime;
        const closingTime = Utils.timeToMinutes(settings.closingTime);

        selectedMovies.forEach(movieId => {
            const movie = Storage.getMovieById(movieId);
            if (!movie) return;

            let showsScheduled = 0;
            const maxShows = movie.maxShows || 5;

            while (showsScheduled < maxShows && currentMinute + movie.runtime + 15 <= closingTime) {
                const screenIndex = showsScheduled % selectedScreens.length;
                const screenId = selectedScreens[screenIndex];

                const hours = Math.floor(currentMinute / 60);
                const minutes = currentMinute % 60;
                const timeStr = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

                const startDateTime = new Date(`${date}T${timeStr}`);
                const endDateTime = Utils.addMinutes(startDateTime, movie.runtime + 15);

                Storage.addShow({
                    movieId,
                    screenId,
                    startTime: startDateTime.toISOString(),
                    endTime: endDateTime.toISOString(),
                    format: movie.formats[0],
                    language: movie.language,
                    occupancy: movie.expectedOccupancy || 70,
                    status: 'Scheduled',
                });

                currentMinute += movie.runtime + 15;
                showsScheduled++;
            }
        });

        Utils.showToast('Auto-schedule completed successfully', 'success');
        Utils.closeModal('autoScheduleModal');
        navigateToSection('timeline');
    }

    function setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                if (e.key === 's') {
                    e.preventDefault();
                    Utils.showToast('Changes are auto-saved', 'info');
                }
                if (e.key === 'f') {
                    e.preventDefault();
                    document.getElementById('globalSearch').focus();
                }
                if (e.key === 'p') {
                    e.preventDefault();
                    window.print();
                }
            }
            if (e.key === 'n') {
                navigateToSection('movies');
            }
        });
    }

    return {
        init,
        navigateToSection,
    };
})();

document.addEventListener('DOMContentLoaded', App.init);
