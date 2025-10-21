document.addEventListener('DOMContentLoaded', () => {
    // Estado global para el ejercicio de respiración
    let breathingInterval;
    let currentBreathingExercise = { inhale: 4, hold: 4, exhale: 4 };
    let breathingPhase = 'Inhala';
    let breathingCount = currentBreathingExercise.inhale;
    let cyclesCompleted = 0;
    let isBreathingActive = false;

    // Determinar la página actual para adjuntar los listeners correctos
    const pageName = window.location.pathname.split('/').pop();

    if (pageName === 'respirar.html') {
        attachBreathingEventListeners();
    } else if (pageName === 'diario.html') {
        attachDiaryEventListeners();
    } else if (pageName === 'comunidad.html') {
        attachCommunityEventListeners();
    } else if (pageName === 'recursos.html') {
        attachResourcesEventListeners();
    }

    // --- Listeners para la sección de Respiración ---
    function attachBreathingEventListeners() {
        const breathingExerciseCards = document.querySelectorAll('.breathing-exercise-card');
        const startBreathingBtn = document.getElementById('start-breathing');
        const resetBreathingBtn = document.getElementById('reset-breathing');

        if (!startBreathingBtn) return; // Salir si los elementos no existen

        breathingExerciseCards.forEach(card => {
            card.addEventListener('click', (e) => {
                e.preventDefault();
                breathingExerciseCards.forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                const exerciseType = card.getAttribute('data-exercise');
                updateBreathingExercise(exerciseType);
                resetBreathing();
            });
        });

        startBreathingBtn.addEventListener('click', () => {
            if (!isBreathingActive) {
                startBreathingExercise();
                startBreathingBtn.innerHTML = '<i class="bi bi-pause-fill me-2"></i>Pausar';
            } else {
                stopBreathingExercise();
                startBreathingBtn.innerHTML = '<i class="bi bi-play-fill me-2"></i>Comenzar';
            }
        });

        resetBreathingBtn.addEventListener('click', resetBreathing);
    }

    // --- Listeners para la sección del Diario ---
    function attachDiaryEventListeners() {
        const moodIcons = document.querySelectorAll('#mood-selector .mood-icon');
        const activityTags = document.querySelectorAll('#activity-selector .activity-tag');
        const saveDiaryEntryBtn = document.getElementById('save-diary-entry');

        if (!saveDiaryEntryBtn) return; // Salir si los elementos no existen

        // Cargar entradas existentes al iniciar
        loadDiaryEntries();

        moodIcons.forEach(icon => {
            icon.addEventListener('click', () => {
                moodIcons.forEach(i => i.classList.remove('selected'));
                icon.classList.add('selected');
            });
        });

        activityTags.forEach(tag => {
            tag.addEventListener('click', () => {
                tag.classList.toggle('selected');
            });
        });

        saveDiaryEntryBtn.addEventListener('click', () => {
            const selectedMood = document.querySelector('#mood-selector .mood-icon.selected');
            const selectedActivities = Array.from(document.querySelectorAll('#activity-selector .activity-tag.selected'))
                                            .map(tag => tag.getAttribute('data-activity'));
            const reflectionText = document.getElementById('reflection-text').value.trim();

            if (selectedMood) {
                // Crear objeto de entrada del diario
                const diaryEntry = {
                    id: Date.now(),
                    date: new Date().toLocaleDateString('es-ES', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                    }),
                    mood: selectedMood.getAttribute('data-mood'),
                    moodIcon: selectedMood.querySelector('i').className,
                    activities: selectedActivities,
                    reflection: reflectionText
                };

                // Guardar en localStorage
                saveDiaryEntry(diaryEntry);

                // Limpiar formulario
                moodIcons.forEach(i => i.classList.remove('selected'));
                activityTags.forEach(tag => tag.classList.remove('selected'));
                document.getElementById('reflection-text').value = '';

                // Mostrar mensaje de éxito
                alert('¡Entrada guardada exitosamente!');

                // Recargar entradas para mostrar la nueva
                loadDiaryEntries();
            } else {
                alert('Por favor, selecciona cómo te sientes hoy.');
            }
        });
    }

    // Función para guardar entrada en localStorage
    function saveDiaryEntry(entry) {
        const entries = getDiaryEntries();
        entries.unshift(entry); // Agregar al inicio para mostrar las más recientes primero
        localStorage.setItem('diaryEntries', JSON.stringify(entries));
    }

    // Función para obtener entradas del localStorage
    function getDiaryEntries() {
        const entries = localStorage.getItem('diaryEntries');
        return entries ? JSON.parse(entries) : [];
    }

    // Función para cargar y mostrar entradas
    function loadDiaryEntries() {
        const entries = getDiaryEntries();
        const entriesContainer = document.getElementById('previous-entries');

        if (!entriesContainer) return;

        if (entries.length === 0) {
            entriesContainer.innerHTML = '<p class="text-muted text-center py-4">No hay entradas anteriores. ¡Comienza registrando cómo te sientes hoy!</p>';
            return;
        }

        entriesContainer.innerHTML = entries.map(entry => `
            <div class="diary-entry-card d-flex align-items-start">
                <div class="mood-indicator me-3"><i class="${entry.moodIcon}"></i></div>
                <div class="flex-grow-1">
                    <p class="mb-1 small text-muted">${entry.date}</p>
                    <div class="mb-2">
                        ${entry.activities.map(activity => `<span class="activity-tag bg-primary text-white">${activity}</span>`).join(' ')}
                    </div>
                    ${entry.reflection ? `<p class="mb-0 mt-2">${entry.reflection}</p>` : ''}
                </div>
            </div>
        `).join('');
    }

    // --- Listeners para la sección de Comunidad ---
    function attachCommunityEventListeners() {
        const postCategoryButtons = document.querySelectorAll('.post-category-button');
        if (!postCategoryButtons.length) return; // Salir si no hay botones

        postCategoryButtons.forEach(button => {
            button.addEventListener('click', () => {
                postCategoryButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
            });
        });
    }

    // --- Listeners para la sección de Recursos ---
    function attachResourcesEventListeners() {
        const searchInput = document.querySelector('.input-group input[type="text"]');
        const filterButtons = document.querySelectorAll('.resource-filter-button');
        const resourceCards = document.querySelectorAll('.resource-card');

        if (!searchInput || !filterButtons.length || !resourceCards.length) return;

        let currentFilter = 'Todos';

        // Función para filtrar recursos
        function filterResources() {
            const searchTerm = searchInput.value.toLowerCase();

            resourceCards.forEach(card => {
                const title = card.querySelector('h6').textContent.toLowerCase();
                const description = card.querySelector('p').textContent.toLowerCase();
                const category = card.getAttribute('data-category');

                const matchesSearch = title.includes(searchTerm) || description.includes(searchTerm);
                const matchesFilter = currentFilter === 'Todos' || category === currentFilter;

                if (matchesSearch && matchesFilter) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        }

        // Event listener para búsqueda
        searchInput.addEventListener('input', filterResources);

        // Event listeners para botones de filtro
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                currentFilter = button.textContent.trim();
                filterResources();
            });
        });
    }

    // --- Funciones para la lógica de respiración ---
    function updateBreathingDisplay() {
        const countEl = document.getElementById('breathing-count');
        const phaseEl = document.getElementById('breathing-phase');
        const cyclesEl = document.getElementById('cycles-completed');
        if(countEl) countEl.textContent = breathingCount;
        if(phaseEl) phaseEl.textContent = breathingPhase;
        if(cyclesEl) cyclesEl.textContent = cyclesCompleted;
    }

    function updateBreathingExercise(exerciseType) {
        if (exerciseType === '4-4-4') {
            currentBreathingExercise = { inhale: 4, hold: 4, exhale: 4 };
        } else if (exerciseType === '4-7-8') {
            currentBreathingExercise = { inhale: 4, hold: 7, exhale: 8 };
        } else if (exerciseType === 'profunda') {
            currentBreathingExercise = { inhale: 6, hold: 2, exhale: 6 };
        }
        resetBreathingState();
    }

    function resetBreathingState() {
        breathingPhase = 'Inhala';
        breathingCount = currentBreathingExercise.inhale;
        cyclesCompleted = 0;
        updateBreathingDisplay();
    }

    function startBreathingExercise() {
        if (isBreathingActive) return;
        isBreathingActive = true;
        
        let currentPhaseDuration = currentBreathingExercise.inhale;
        let phaseStartTime = Date.now();

        breathingInterval = setInterval(() => {
            const elapsedTime = Math.floor((Date.now() - phaseStartTime) / 1000);

            if (elapsedTime >= currentPhaseDuration) {
                if (breathingPhase === 'Inhala') {
                    breathingPhase = 'Mantén';
                    currentPhaseDuration = currentBreathingExercise.hold;
                } else if (breathingPhase === 'Mantén') {
                    breathingPhase = 'Exhala';
                    currentPhaseDuration = currentBreathingExercise.exhale;
                } else if (breathingPhase === 'Exhala') {
                    cyclesCompleted++;
                    breathingPhase = 'Inhala';
                    currentPhaseDuration = currentBreathingExercise.inhale;
                }
                breathingCount = currentPhaseDuration;
                phaseStartTime = Date.now();
            } else {
                breathingCount = currentPhaseDuration - elapsedTime;
            }
            updateBreathingDisplay();
        }, 1000);
    }

    function stopBreathingExercise() {
        clearInterval(breathingInterval);
        isBreathingActive = false;
        const startBreathingBtn = document.getElementById('start-breathing');
        if (startBreathingBtn) {
            startBreathingBtn.innerHTML = '<i class="bi bi-play-fill me-2"></i>Comenzar';
        }
    }

    function resetBreathing() {
        stopBreathingExercise();
        resetBreathingState();
        const startBreathingBtn = document.getElementById('start-breathing');
        if (startBreathingBtn) {
            startBreathingBtn.innerHTML = '<i class="bi bi-play-fill me-2"></i>Comenzar';
        }
    }
});
