const DragDrop = (() => {
    let draggedElement = null;
    let draggedShowId = null;
    let offsetX = 0;
    let offsetY = 0;

    function initDragDrop() {
        document.addEventListener('dragstart', handleDragStart, false);
        document.addEventListener('dragend', handleDragEnd, false);
        document.addEventListener('dragover', handleDragOver, false);
        document.addEventListener('drop', handleDrop, false);
        document.addEventListener('mousedown', handleMouseDown, false);
        document.addEventListener('mousemove', handleMouseMove, false);
        document.addEventListener('mouseup', handleMouseUp, false);
    }

    function handleMouseDown(e) {
        if (e.target.closest('.timeline-show')) {
            const show = e.target.closest('.timeline-show');
            draggedElement = show;
            draggedShowId = parseInt(show.dataset.showId);
            
            const rect = show.getBoundingClientRect();
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;

            show.classList.add('dragging');
            show.style.cursor = 'grabbing';
        }
    }

    function handleMouseMove(e) {
        if (draggedElement) {
            draggedElement.style.cursor = 'grabbing';
        }
    }

    function handleMouseUp(e) {
        if (draggedElement && draggedShowId) {
            draggedElement.classList.remove('dragging');
            draggedElement.style.cursor = 'grab';

            const hourCell = e.target.closest('.timeline-hour-cell');
            if (hourCell && hourCell !== draggedElement.closest('.timeline-hour-cell')) {
                const screenId = parseInt(hourCell.dataset.screen);
                const hour = parseInt(hourCell.dataset.hour);

                const show = Storage.getShowById(draggedShowId);
                if (show) {
                    const newTime = `${String(hour).padStart(2, '0')}:00`;
                    const date = Utils.getDateString(new Date(show.startTime));
                    const startDateTime = new Date(`${date}T${newTime}`);
                    const movie = Storage.getMovieById(show.movieId);
                    const endDateTime = Utils.addMinutes(startDateTime, movie.runtime + 15);

                    Storage.updateShow(draggedShowId, {
                        screenId,
                        startTime: startDateTime.toISOString(),
                        endTime: endDateTime.toISOString(),
                    });

                    Utils.showToast('Show rescheduled successfully', 'success');
                    Timeline.renderTimelineSection();
                }
            }

            draggedElement = null;
            draggedShowId = null;
        }
    }

    function handleDragStart(e) {
        if (e.target.closest('.timeline-show')) {
            e.dataTransfer.effectAllowed = 'move';
            e.target.style.opacity = '0.5';
        }
    }

    function handleDragEnd(e) {
        if (e.target.closest('.timeline-show')) {
            e.target.style.opacity = '1';
        }
    }

    function handleDragOver(e) {
        if (e.dataTransfer.types.includes('text/html')) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
        }
    }

    function handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    return {
        initDragDrop,
    };
})();
