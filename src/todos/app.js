import todoStore, { Filters, CategoryFilters } from '../store/todo.store';
import html from './app.html?raw'
import { renderTodos, renderPending } from './use-cases';

const elementIds = {
    ClearCompleted: '.clear-completed',
    TodoList: '.todo-list',
    NewTodoInput: '#new-todo-input',
    TodoFilters: '.filtro',
    PendingCountLabel: '#pending-count',
    TodoOptions: '#todo-options',
    TodoCategory: '#todo-category',
    TodoDate: '#todo-date',
    ThemeToggle: '#theme-toggle',
    DetailsModal: '#details-modal',
    DetailsOverlay: '.details-overlay',
    DetailsClose: '#details-close',
    DetailsBtnClose: '#details-btn-close',
    DetailsBtnDelete: '#details-btn-delete',
    DetailsDescription: '#details-description',
    DetailsCategory: '#details-category',
    DetailsStatus: '#details-status',
    DetailsDue: '#details-due',
    DetailsCreated: '#details-created',
    DetailsBtnEdit: '#details-btn-edit',
    EditDescription: '#edit-description',
    EditCategory: '#edit-category',
    EditDueDate: '#edit-due-date',
    ViewModeElements: '.view-mode-element',
    EditModeElements: '.edit-mode-element',
    FiltersCategory: '.filtro-cat',
    SaveTodos: '#save-todos'
}
/**
 * 
 * @param {String} elementId 
 */


export const App = ( elementId ) => {

    const updatePendingCount = () =>{
        renderPending(elementIds.PendingCountLabel);
    }

    const updateToggleAllState = () => {
        const toggleAllEl = document.querySelector('#toggle-all');
        const todos = todoStore.getTodos(Filters.All);
        if (toggleAllEl && todos.length > 0) {
            const allCompleted = todos.every(todo => todo.done);
            toggleAllEl.checked = allCompleted;
        } else if (toggleAllEl) {
            toggleAllEl.checked = false;
        }
    }

    const syncCategoryFilterSelected = () => {
        const current = todoStore.getCurrentCategoryFilter ? todoStore.getCurrentCategoryFilter() : 'all';
        const els = document.querySelectorAll(elementIds.FiltersCategory);
        els.forEach(el => {
            const cat = (el.getAttribute('data-category') || 'all');
            if (cat === current) el.classList.add('selected');
            else el.classList.remove('selected');
        });
    }

    const displayTodos = () => {
        const todos = todoStore.getTodos( todoStore.getCurrentFilter() );
        renderTodos( elementIds.TodoList, todos);
        updatePendingCount();
        updateToggleAllState();
        syncCategoryFilterSelected();
    }

    //Cuando la funcion App() se llama
    (() => {
        const element = document.querySelector(elementId);
        if (!element) throw new Error(`Element with id ${elementId} not found`);

        const app = document.createElement('div');
        app.innerHTML = html;
        element.append(app);
        displayTodos();
    })();

    // Inicializar modo oscuro (después de renderizar HTML)
    const initTheme = () => {
        const savedTheme = localStorage.getItem('theme') || 'light';
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-mode');
            const themeIcon = document.querySelector(elementIds.ThemeToggle + ' .theme-icon');
            if (themeIcon) {
                themeIcon.textContent = '☀️';
            }
        }
    };

    const addTodoFromInput = () => {
        if (!newDescriptionInput) return;
    
        const description = newDescriptionInput.value.trim();
        if (!description) return;
    
        const category = todoCategory ? todoCategory.value : 'personal';
        const dueDate = todoDate ? todoDate.value || null : null;
    
        todoStore.addTodo(description, category, dueDate);
        displayTodos();
    
        newDescriptionInput.value = '';
        if (todoDate) todoDate.value = '';
        if (todoCategory) todoCategory.value = 'personal';
        if (todoOptions) todoOptions.style.display = 'none';
    };
    

    //Referencias HTML (después de que el HTML esté en el DOM)
    const newDescriptionInput = document.querySelector( elementIds.NewTodoInput);
    const todoListUL = document.querySelector( elementIds.TodoList);
    const clearCompletedButton = document.querySelector(elementIds.ClearCompleted);
    const filtersLis = document.querySelectorAll( elementIds.TodoFilters );
    const filtersCategoryLis = document.querySelectorAll( elementIds.FiltersCategory );
    const todoOptions = document.querySelector( elementIds.TodoOptions );
    const todoCategory = document.querySelector( elementIds.TodoCategory );
    const todoDate = document.querySelector( elementIds.TodoDate );
    const themeToggle = document.querySelector( elementIds.ThemeToggle );
    const toggleAll = document.querySelector('#toggle-all');
    const detailsModal = document.querySelector( elementIds.DetailsModal );
    const detailsOverlay = document.querySelector( elementIds.DetailsOverlay );
    const detailsCloseBtn = document.querySelector( elementIds.DetailsClose );
    const detailsBtnClose = document.querySelector( elementIds.DetailsBtnClose );
    const detailsBtnDelete = document.querySelector( elementIds.DetailsBtnDelete );
    const detailsBtnEdit = document.querySelector(elementIds.DetailsBtnEdit);
    const editDescriptionInput = document.querySelector(elementIds.EditDescription);
    const editCategorySelect = document.querySelector(elementIds.EditCategory);
    const editDueDateInput = document.querySelector(elementIds.EditDueDate);
    const viewModeElements = document.querySelectorAll(elementIds.ViewModeElements);
    const editModeElements = document.querySelectorAll(elementIds.EditModeElements);
    const saveTodosBtn = document.querySelector(elementIds.SaveTodos);
    

    // Mostrar modal de detalles
    const displayTodoDetails = ( todoId ) => {
        const todo = todoStore.getTodoById( todoId );
        if (!todo || !detailsModal) return;

        currentDetailsTodoId = todoId;
        isEditingDetails = false; // Siempre iniciar en modo de visualización

        const descEl = document.querySelector( elementIds.DetailsDescription );
        const catEl = document.querySelector( elementIds.DetailsCategory );
        const statusEl = document.querySelector( elementIds.DetailsStatus );
        const dueEl = document.querySelector( elementIds.DetailsDue );
        const createdEl = document.querySelector( elementIds.DetailsCreated );

        if (descEl) descEl.textContent = todo.description;
        if (catEl) {
            catEl.textContent = (todo.category || 'personal').charAt(0).toUpperCase() + (todo.category || 'personal').slice(1);
            catEl.className = 'details-category-badge category-' + (todo.category || 'personal');
        }
        if (statusEl) statusEl.textContent = todo.done ? 'Completada' : 'Pendiente';
        if (dueEl) {
            if (todo.dueDate) {
                try {
                    dueEl.textContent = new Date(todo.dueDate).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });
                } catch (e) {
                    dueEl.textContent = todo.dueDate;
                }
            } else {
                dueEl.textContent = '—';
            }
        }
        if (createdEl) {
            try {
                const d = todo.createdAt ? new Date(todo.createdAt) : null;
                createdEl.textContent = d ? d.toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
            } catch (e) {
                createdEl.textContent = '—';
            }
        }

        // Campos de edición
        if (editDescriptionInput) editDescriptionInput.value = todo.description;
        if (editCategorySelect) editCategorySelect.value = todo.category || 'personal';
        if (editDueDateInput) editDueDateInput.value = todo.dueDate ? new Date(todo.dueDate).toISOString().split('T')[0] : '';

        // Gestionar visibilidad de elementos y botones
        viewModeElements.forEach(el => el.classList.remove('hidden'));
        editModeElements.forEach(el => el.classList.add('hidden'));

        if (detailsBtnEdit) {
            detailsBtnEdit.textContent = 'Editar';
            detailsBtnEdit.classList.remove('details-btn-save');
        }
        if (detailsBtnClose) detailsBtnClose.classList.remove('hidden');
        if (detailsBtnDelete) detailsBtnDelete.classList.remove('hidden');

        detailsModal.setAttribute('data-details-todo-id', todoId);
        detailsModal.classList.remove('hidden');
        detailsModal.setAttribute('aria-hidden', 'false');
    };

    const closeDetailsModal = () => {
        if (!detailsModal) return;
        detailsModal.classList.add('hidden');
        detailsModal.setAttribute('aria-hidden', 'true');
        detailsModal.removeAttribute('data-details-todo-id');
        isEditingDetails = false; // Resetear estado de edición al cerrar
        currentDetailsTodoId = null;

        // Asegurarse de que los elementos de vista estén visibles y los de edición ocultos al cerrar
        viewModeElements.forEach(el => el.classList.remove('hidden'));
        editModeElements.forEach(el => el.classList.add('hidden'));

        if (detailsBtnEdit) {
            detailsBtnEdit.textContent = 'Editar';
            detailsBtnEdit.classList.remove('details-btn-save');
        }
        if (detailsBtnClose) detailsBtnClose.classList.remove('hidden');
        if (detailsBtnDelete) detailsBtnDelete.classList.remove('hidden');
    };

    const toggleEditMode = () => {
        isEditingDetails = !isEditingDetails;

        if (isEditingDetails) {
            viewModeElements.forEach(el => el.classList.add('hidden'));
            editModeElements.forEach(el => el.classList.remove('hidden'));
            if (detailsBtnEdit) {
                detailsBtnEdit.textContent = 'Guardar Cambios';
                detailsBtnEdit.classList.add('details-btn-save');
            }
            if (detailsBtnClose) detailsBtnClose.classList.add('hidden');
            if (detailsBtnDelete) detailsBtnDelete.classList.add('hidden');
        } else {
            viewModeElements.forEach(el => el.classList.remove('hidden'));
            editModeElements.forEach(el => el.classList.add('hidden'));
            if (detailsBtnEdit) {
                detailsBtnEdit.textContent = 'Editar';
                detailsBtnEdit.classList.remove('details-btn-save');
            }
            if (detailsBtnClose) detailsBtnClose.classList.remove('hidden');
            if (detailsBtnDelete) detailsBtnDelete.classList.remove('hidden');
        }
    };

    const saveDetailsChanges = () => {
        if (!currentDetailsTodoId) return;

        const newDescription = editDescriptionInput ? editDescriptionInput.value.trim() : '';
        const newCategory = editCategorySelect ? editCategorySelect.value : 'personal';
        const newDueDate = editDueDateInput ? editDueDateInput.value || null : null;

        if (newDescription) {
            todoStore.updateTodo(currentDetailsTodoId, {
                description: newDescription,
                category: newCategory,
                dueDate: newDueDate
            });
            displayTodos();
            toggleEditMode(); // Volver al modo de visualización
        } else {
            // Si la descripción está vacía, no guardar y quizás mostrar una alerta
            alert('La descripción no puede estar vacía.');
        }
    };

    const deleteFromDetailsModal = () => {
        const id = detailsModal ? detailsModal.getAttribute('data-details-todo-id') : null;
        if (id) {
            todoStore.deleteTodo(id);
            closeDetailsModal();
            displayTodos();
        }
    };

    // Inicializar tema después de obtener referencias
    initTheme();
    
    // Mostrar/ocultar opciones al enfocar el input
    if (newDescriptionInput && todoOptions) {
        newDescriptionInput.addEventListener('focus', () => {
            todoOptions.style.display = 'flex';
        });
    }

    //Listeners - agregar TODO con Enter (keyCode 13 o key 'Enter')
    if (newDescriptionInput) {
        newDescriptionInput.addEventListener('keydown', (event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            addTodoFromInput();
        });        
    }

    // Toggle modo oscuro/claro
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const isDark = document.body.classList.contains('dark-mode');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            const themeIcon = themeToggle.querySelector('.theme-icon');
            if (themeIcon) {
                themeIcon.textContent = isDark ? '☀️' : '🌙';
            }
        });
    }

    // Toggle all todos
    if (toggleAll) {
        toggleAll.addEventListener('change', (event) => {
            const todos = todoStore.getTodos(Filters.All);
            const allCompleted = todos.every(todo => todo.done);
            
            todos.forEach(todo => {
                if (todo.done !== !allCompleted) {
                    todoStore.toggleTodo(todo.id);
                }
            });
            displayTodos();
        });
    }

    // Toggle todo (checkbox), eliminar, o mostrar detalles al clic en la actividad
    if (todoListUL) {
        todoListUL.addEventListener( 'click', (event) =>{
            if (event.target.classList.contains('toggle')) {
                const element = event.target.closest('[data-id]');
                if (!element) return;
                todoStore.toggleTodo(element.getAttribute('data-id'));
                displayTodos();
                return;
            }
            if (event.target.classList.contains('destroy-btn')) {
                const element = event.target.closest('[data-id]');
                if (!element) return;
                todoStore.deleteTodo(element.getAttribute('data-id'));
                displayTodos();
                return;
            }
            // Clic en el botón de editar -> entrar en modo edición
            if (event.target.classList.contains('edit-btn')) {
                const li = event.target.closest('li[data-id]');
                if (!li) return;
                
                const todoId = li.getAttribute('data-id');
                editingTodoId = todoId;
                
                li.classList.add('editing');
                const editInput = li.querySelector('.edit');
                if (editInput) {
                    editInput.focus();
                    editInput.select();
                }
                return;
            }
            // Clic en el botón de guardar -> guardar cambios
            if (event.target.classList.contains('save-edit-btn')) {
                const li = event.target.closest('li[data-id]');
                if (!li || !li.classList.contains('editing')) return;
                
                const todoId = li.getAttribute('data-id');
                const editInput = li.querySelector('.edit');
                const editCategory = li.querySelector('.edit-category');
                const editDate = li.querySelector('.edit-date');
                
                const newDescription = editInput ? editInput.value.trim() : '';
                const newCategory = editCategory ? editCategory.value : 'personal';
                const newDueDate = editDate ? (editDate.value || null) : null;
                
                if (newDescription) {
                    todoStore.updateTodo(todoId, { 
                        description: newDescription,
                        category: newCategory,
                        dueDate: newDueDate
                    });
                }
                displayTodos();
                editingTodoId = null;
                return;
            }
            // Clic en la actividad (label/view) -> mostrar detalles
            if (event.target.closest('label') || event.target.closest('.view')) {
                const li = event.target.closest('li[data-id]');
                if (li) displayTodoDetails(li.getAttribute('data-id'));
            }
        })
    }

    // Edición inline (doble clic)
    let editingTodoId = null;
    
    if (todoListUL) {
        todoListUL.addEventListener('dblclick', (event) => {
        const label = event.target.closest('label');
        if (!label) return;
        
        const li = label.closest('li[data-id]');
        if (!li) return;
        
        const todoId = li.getAttribute('data-id');
        editingTodoId = todoId;
        
        li.classList.add('editing');
        const editInput = li.querySelector('.edit');
        if (editInput) {
            editInput.focus();
            editInput.select();
        }
    });

    // Guardar edición con Enter
    todoListUL.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== 'Escape') return;
        
        const li = event.target.closest('li[data-id]');
        if (!li || !li.classList.contains('editing')) return;
        
        const todoId = li.getAttribute('data-id');
        const editInput = li.querySelector('.edit');
        const editCategory = li.querySelector('.edit-category');
        const editDate = li.querySelector('.edit-date');
        
        if (event.key === 'Enter') {
            const newDescription = editInput ? editInput.value.trim() : '';
            const newCategory = editCategory ? editCategory.value : 'personal';
            const newDueDate = editDate ? (editDate.value || null) : null;
            
            if (newDescription) {
                todoStore.updateTodo(todoId, { 
                    description: newDescription,
                    category: newCategory,
                    dueDate: newDueDate
                });
                displayTodos();
            } else {
                displayTodos();
            }
        } else if (event.key === 'Escape') {
            displayTodos();
        }
        
        editingTodoId = null;
    });

    // Guardar con botón "Guardar"
    todoListUL.addEventListener('click', (event) => {
        if (!event.target.classList.contains('save-edit-btn')) return;

        const li = event.target.closest('li[data-id]');
        if (!li || !li.classList.contains('editing')) return;

        const todoId = li.getAttribute('data-id');
        const editInput = li.querySelector('.edit');
        const editCategory = li.querySelector('.edit-category');
        const editDate = li.querySelector('.edit-date');

        const newDescription = editInput ? editInput.value.trim() : '';
        const newCategory = editCategory ? editCategory.value : 'personal';
        const newDueDate = editDate ? (editDate.value || null) : null;

        if (newDescription) {
            todoStore.updateTodo(todoId, {
                description: newDescription,
                category: newCategory,
                dueDate: newDueDate
            });
        }

        editingTodoId = null;
        displayTodos();
    });
}

    if (clearCompletedButton) {
        clearCompletedButton.addEventListener( 'click', () =>{
            todoStore.deleteCompleted();
            displayTodos();
        })
    }

    // Modal de detalles: cerrar y eliminar
    if (detailsOverlay) detailsOverlay.addEventListener('click', closeDetailsModal);
    if (detailsCloseBtn) detailsCloseBtn.addEventListener('click', closeDetailsModal);
    if (detailsBtnClose) detailsBtnClose.addEventListener('click', closeDetailsModal);
    if (detailsBtnDelete) {
        detailsBtnDelete.addEventListener('click', deleteFromDetailsModal);
    }

    if (detailsBtnEdit) {
        detailsBtnEdit.addEventListener('click', () => {
            if (detailsBtnEdit.classList.contains('details-btn-save')) {
                saveDetailsChanges();
            } else {
                toggleEditMode();
            }
        });
    }
    // Filtro por categoría (syncCategoryFilterSelected ya está definida arriba y se llama en displayTodos)
    if (filtersCategoryLis && filtersCategoryLis.length > 0) {
        filtersCategoryLis.forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                const cat = el.getAttribute('data-category') || CategoryFilters.All;
                todoStore.setCategoryFilter(cat);
                filtersCategoryLis.forEach(item => item.classList.remove('selected'));
                el.classList.add('selected');
                displayTodos();
            });
        });
    }

    if (filtersLis && filtersLis.length > 0) {
        filtersLis.forEach( element =>{
        element.addEventListener('click',(element =>{
            filtersLis.forEach( el => el.classList.remove('selected'));
            element.target.classList.add('selected');

            switch(element.target.text){
                case 'Todos':
                    todoStore.setFilter( Filters.All )
                break;
                case 'Pendientes':
                    todoStore.setFilter( Filters.Pending )
                break;
                case 'Completados':
                    todoStore.setFilter( Filters.Completed )
                break;
            }
            displayTodos();
        }));
        })
    }

    // Save todos button
    if (saveTodosBtn) {
        saveTodosBtn.addEventListener('click', () => {
            addTodoFromInput();
    
            saveTodosBtn.classList.add('saved');
            saveTodosBtn.querySelector('.save-text').textContent = 'Guardado';
    
            setTimeout(() => {
                saveTodosBtn.classList.remove('saved');
                saveTodosBtn.querySelector('.save-text').textContent = 'Guardar';
            }, 1200);
        });
    }
    

}