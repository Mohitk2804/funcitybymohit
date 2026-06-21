const Analytics = (() => {
    function renderAnalyticsSection() {
        const container = document.getElementById('analyticsContent');
        const shows = Storage.getShows();
        const movies = Storage.getMovies();
        const screens = Storage.getScreens();

        const todayShows = shows.filter(s => {
            const showDate = new Date(s.startTime).toDateString();
            return showDate === new Date().toDateString();
        });

        const totalShowTime = todayShows.reduce((sum, show) => {
            const movie = movies.find(m => m.id === show.movieId);
            return sum + (movie?.runtime || 0);
        }, 0);

        const screenUtilization = screens.map(screen => {
            const screenShows = todayShows.filter(s => s.screenId === screen.id);
            const operatingMinutes = Utils.getMinutesDifference(
                Storage.getSettings().openingTime,
                Storage.getSettings().closingTime
            );
            const usedMinutes = screenShows.reduce((sum, show) => {
                const movie = movies.find(m => m.id === show.movieId);
                return sum + (movie?.runtime || 0) + 15;
            }, 0);
            return {
                screen: screen.name,
                utilization: Math.round((usedMinutes / operatingMinutes) * 100),
            };
        });

        const expectedRevenue = todayShows.reduce((sum, show) => {
            const screen = screens.find(s => s.id === show.screenId);
            const seatsBooked = Math.round((screen?.capacity || 0) * ((show.occupancy || 0) / 100));
            return sum + (seatsBooked * 150);
        }, 0);

        const movieStats = movies.map(movie => {
            const movieShows = todayShows.filter(s => s.movieId === movie.id);
            const avgOccupancy = movieShows.length > 0 
                ? Math.round(movieShows.reduce((sum, s) => sum + (s.occupancy || 0), 0) / movieShows.length)
                : 0;
            return {
                name: movie.name,
                shows: movieShows.length,
                avgOccupancy,
            };
        }).filter(m => m.shows > 0).sort((a, b) => b.shows - a.shows);

        let html = `
            <div class="analytics-grid">
                <div class="analytics-card">
                    <div class="analytics-card-header">
                        <span class="analytics-card-title">Today's Movies</span>
                        <span class="analytics-card-icon">🎬</span>
                    </div>
                    <div class="analytics-card-value">${new Set(todayShows.map(s => s.movieId)).size}</div>
                    <div class="analytics-card-change positive">
                        <span class="change-arrow">↑</span> Scheduled
                    </div>
                </div>

                <div class="analytics-card">
                    <div class="analytics-card-header">
                        <span class="analytics-card-title">Today's Shows</span>
                        <span class="analytics-card-icon">▶️</span>
                    </div>
                    <div class="analytics-card-value">${todayShows.length}</div>
                    <div class="analytics-card-change positive">
                        <span class="change-arrow">↑</span> Running
                    </div>
                </div>

                <div class="analytics-card">
                    <div class="analytics-card-header">
                        <span class="analytics-card-title">Active Screens</span>
                        <span class="analytics-card-icon">🎥</span>
                    </div>
                    <div class="analytics-card-value">${new Set(todayShows.map(s => s.screenId)).size}/${screens.length}</div>
                    <div class="analytics-card-change positive">
                        <span class="change-arrow">→</span> ${Math.round((new Set(todayShows.map(s => s.screenId)).size / screens.length) * 100)}% Util.
                    </div>
                </div>

                <div class="analytics-card">
                    <div class="analytics-card-header">
                        <span class="analytics-card-title">Avg Occupancy</span>
                        <span class="analytics-card-icon">👥</span>
                    </div>
                    <div class="analytics-card-value">${todayShows.length > 0 ? Math.round(todayShows.reduce((sum, s) => sum + (s.occupancy || 0), 0) / todayShows.length) : 0}%</div>
                    <div class="analytics-card-change positive">
                        <span class="change-arrow">↑</span> Per Show
                    </div>
                </div>

                <div class="analytics-card">
                    <div class="analytics-card-header">
                        <span class="analytics-card-title">Expected Revenue</span>
                        <span class="analytics-card-icon">💰</span>
                    </div>
                    <div class="analytics-card-value">₹${(expectedRevenue / 1000).toFixed(0)}K</div>
                    <div class="analytics-card-change positive">
                        <span class="change-arrow">↑</span> Today
                    </div>
                </div>

                <div class="analytics-card">
                    <div class="analytics-card-header">
                        <span class="analytics-card-title">Runtime Utilized</span>
                        <span class="analytics-card-icon">⏱️</span>
                    </div>
                    <div class="analytics-card-value">${totalShowTime}h</div>
                    <div class="analytics-card-change positive">
                        <span class="change-arrow">→</span> Total
                    </div>
                </div>
            </div>

            <div class="chart-container">
                <div class="chart-header">
                    <h3 class="chart-title">Screen Utilization</h3>
                </div>
                ${renderScreenUtilizationChart(screenUtilization)}
            </div>

            ${movieStats.length > 0 ? `
                <div class="chart-container">
                    <div class="chart-header">
                        <h3 class="chart-title">Top Performing Movies</h3>
                    </div>
                    <div class="analytics-table">
                        <div class="analytics-table-header">
                            <div>Movie</div>
                            <div>Shows</div>
                            <div>Avg Occupancy</div>
                        </div>
                        <div class="analytics-table-body">
                            ${movieStats.slice(0, 10).map(stat => `
                                <div class="analytics-table-row">
                                    <div class="table-cell">${stat.name}</div>
                                    <div class="table-cell table-cell-numeric">${stat.shows}</div>
                                    <div class="table-cell table-cell-numeric" style="color: var(--success);">${stat.avgOccupancy}%</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            ` : ''}

            <div class="analytics-summary">
                <div class="summary-stat">
                    <div class="summary-label">Busiest Screen</div>
                    <div class="summary-value">${screenUtilization.length > 0 ? screenUtilization[0].screen : 'N/A'}</div>
                    <div class="summary-detail">${screenUtilization.length > 0 ? screenUtilization[0].utilization + '%' : '0%'} utilization</div>
                </div>
                <div class="summary-stat">
                    <div class="summary-label">Least Used Screen</div>
                    <div class="summary-value">${screenUtilization.length > 0 ? screenUtilization[screenUtilization.length - 1].screen : 'N/A'}</div>
                    <div class="summary-detail">${screenUtilization.length > 0 ? screenUtilization[screenUtilization.length - 1].utilization + '%' : '0%'} utilization</div>
                </div>
                <div class="summary-stat">
                    <div class="summary-label">Expected Seats Filled</div>
                    <div class="summary-value">${todayShows.reduce((sum, show) => {
                        const screen = screens.find(s => s.id === show.screenId);
                        return sum + Math.round((screen?.capacity || 0) * ((show.occupancy || 0) / 100));
                    }, 0)}</div>
                    <div class="summary-detail">Total capacity sold</div>
                </div>
            </div>
        `;

        container.innerHTML = html;
    }

    function renderScreenUtilizationChart(data) {
        const maxUtil = Math.max(...data.map(d => d.utilization), 1);

        return `
            <div class="analytics-table">
                <div class="analytics-table-header">
                    <div>Screen</div>
                    <div>Utilization</div>
                </div>
                <div class="analytics-table-body">
                    ${data.map(item => `
                        <div class="analytics-table-row">
                            <div class="table-cell">${item.screen}</div>
                            <div class="table-cell">
                                <div style="display: flex; align-items: center; gap: 8px;">
                                    <div style="flex: 1; height: 6px; background: var(--bg-tertiary); border-radius: 3px; overflow: hidden;">
                                        <div style="height: 100%; width: ${(item.utilization / maxUtil) * 100}%; background: linear-gradient(90deg, var(--primary), var(--primary-light)); transition: width 0.3s;"></div>
                                    </div>
                                    <div style="min-width: 35px; text-align: right; font-weight: 600; color: var(--text-secondary);">${item.utilization}%</div>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    return {
        renderAnalyticsSection,
    };
})();
