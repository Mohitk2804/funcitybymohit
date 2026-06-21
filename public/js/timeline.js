const Timeline = (() => {
    let currentDate = new Date();
    let selectedShow = null;

    function renderTimelineSection() {
        const container = document.getElementById('timelineContent');
        const dateInput = document.getElementById('timelineDate');
        
        currentDate = new Date(dateInput.value || Utils.getCurrentDate());
        const shows = Storage.getShowsByDate(currentDate);
        const screens = Storage.getScreens();
        const movies = Storage.getMovies();

        let html = `
            <div class="timeline-legend">
                <div class="legend-item">
                    <div class="legend-color" style="background: linear-gradient(135deg, var(--primary), var(--primary-light));"></div>
                    <span class="legend-label">High Priority</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color" style="background: linear-gradient(135deg, var(--success), #6ee7b7);"></div>
                    <span class="legend-label">Medium Priority</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color" style="background: linear-gradient(135deg, #6b7280, #9ca3af);"></div>
                    <span class="legend-label">Low Priority</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color" style="background: linear-gradient(135deg, var(--danger), #ff6b6b);"></div>
                    <span class="legend-label">Conflict</span>
                </div>
            </div>

            <div class="timeline-container">
                <div class="timeline-wrapper">
                    <div class="timeline-hours">
                        ${generateHours()}
                    </div>
                    <div class="timeline-rows">
                        ${screens.map(screen => renderTimelineRow(screen, shows, movies)).join('')}
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = html;
        attachTimelineEventListeners();
    }

    function generateHours() {
        let html = '';
        for (let hour = 9; hour <= 23; hour++) {
            html += `<div class="timeline-hour">${String(hour).padStart(2, '0')}:00</div>`;
        }
        return html;
    }

    function renderTimelineRow(screen, shows, movies) {
        const screenShows = shows.filter(s => s.screenId === screen.id);

        let html = `
            <div class="timeline-row">
                <div class="timeline-row-label">
                    <div class="row-label-content">
                        <div class="row-label-name">${screen.name}</div>
                        <div class="row-label-capacity">${screen.capacity} seats</div>
                    </div>
                    <div class="row-capacity-indicator">
                        ${screenShows.length}
                    </div>
                </div>
                <div class="timeline-row-content">
        `;

        for (let hour = 9; hour <= 23; hour++) {
            html += `<div class="timeline-hour-cell" data-screen="${screen.id}" data-hour="${hour}">`;

            screenShows.forEach(show => {
                const showHour = new Date(show.startTime).getHours();
                const showMinute = new Date(show.startTime).getMinutes();
                const movie = movies.find(m => m.id === show.movieId);

                if (showHour === hour) {
                    const priorityClass = movie?.priority.toLowerCase() || 'medium';
                    const statusClass = show.conflict ? 'conflict' : priorityClass;

                    html += `
                        <div class="timeline-show ${statusClass}" data-show-id="${show.id}" data-movie-id="${show.movieId}" data-screen-id="${show.screenId}">
                            <div class="show-name">${movie?.name.substring(0, 12)}</div>
                            <div class="show-time">${String(showHour).padStart(2, '0')}:${String(showMinute).padStart(2, '0')}</div>
                        </div>
                    `;
                }
            });

            html += `</div>`;
        }

        html += `</div></div>`;
        return html;
    }

    function attachTimelineEventListeners() {
        document.getElementById('timelineDate').addEventListener('change', renderTimelineSection);

        document.getElementById('prevDay').addEventListener('click', () => {
            const dateInput = document.getElementById('timelineDate');
            const newDate = Utils.addDays(new Date(dateInput.value), -1);
            dateInput.value = Utils.getDateString(newDate);
            dateInput.dispatchEvent(new Event('change'));
        });

        document.getElementById('nextDay').addEventListener('click', () => {
            const dateInput = document.getElementById('timelineDate');
            const newDate = Utils.addDays(new Date(dateInput.value), 1);
            dateInput.value = Utils.getDateString(newDate);
            dateInput.dispatchEvent(new Event('change'));
        });

        document.querySelectorAll('.timeline-show').forEach(showBlock => {
            showBlock.addEventListener('click', (e) => {
                e.stopPropagation();
                const showId = parseInt(showBlock.dataset.showId);
                showShowInfo(showId);
            });
        });
    }

    function showShowInfo(showId) {
        const show = Storage.getShowById(showId);
        if (!show) return;

        const movie = Storage.getMovieById(show.movieId);
        const screen = Storage.getScreenById(show.screenId);

        const startTime = Utils.getTimeFromDateTime(show.startTime);
        const endTime = Utils.getTimeFromDateTime(show.endTime);

        const infoPanel = document.getElementById('showInfoPanel') || createShowInfoPanel();
        infoPanel.innerHTML = `
            <div class="info-panel-header">
                <h3 class="info-panel-title">${movie?.name}</h3>
                <button class="info-panel-close">✕</button>
            </div>
            <div class="info-panel-content">
                <div class="info-section">
                    <div class="info-section-title">Show Details</div>
                    <div class="info-row">
                        <span class="info-label">Time</span>
                        <span class="info-value">${startTime} - ${endTime}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Screen</span>
                        <span class="info-value">${screen?.name}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Format</span>
                        <span class="info-value">${show.format}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Language</span>
                        <span class="info-value">${show.language}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Occupancy</span>
                        <span class="info-value">${show.occupancy}%</span>
                    </div>
                </div>
                <div class="info-section">
                    <div class="info-section-title">Movie Info</div>
                    <div class="info-row">
                        <span class="info-label">Duration</span>
                        <span class="info-value">${movie?.runtime} minutes</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Genre</span>
                        <span class="info-value">${movie?.genre}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Certificate</span>
                        <span class="info-value">${movie?.certificate}</span>
                    </div>
                </div>
            </div>
            <div class="info-panel-actions">
                <button class="btn btn-sm btn-primary edit-show-btn" data-id="${showId}">✏️ Edit</button>
                <button class="btn btn-sm btn-danger delete-show-btn" data-id="${showId}">🗑️ Delete</button>
            </div>
        `;

        infoPanel.classList.add('active');

        infoPanel.querySelector('.info-panel-close').addEventListener('click', () => {
            infoPanel.classList.remove('active');
        });

        infoPanel.querySelector('.edit-show-btn').addEventListener('click', () => {
            // Trigger scheduler edit
            const schedulerSection = document.querySelector('[data-section="scheduler"]');
            if (schedulerSection) schedulerSection.click();
        });

        infoPanel.querySelector('.delete-show-btn').addEventListener('click', () => {
            if (confirm('Delete this show?')) {
                Storage.deleteShow(showId);
                Utils.showToast('Show deleted', 'success');
                renderTimelineSection();
                infoPanel.classList.remove('active');
            }
        });
    }

    function createShowInfoPanel() {
        const panel = document.createElement('div');
        panel.id = 'showInfoPanel';
        panel.className = 'show-info-panel';
        document.body.appendChild(panel);
        return panel;
    }

    return {
        renderTimelineSection,
    };
})();
