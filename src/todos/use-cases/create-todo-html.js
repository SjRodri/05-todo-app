import { Todo } from "../models/todo.model";

/**
 * Create HTML for a todo item.
 * @param {Todo} todo - The todo object.
 * @returns {HTMLElement} - The HTML element representing the todo item.
 */
/**
 * Escapa HTML para prevenir XSS
 * @param {String} text 
 * @returns {String}
 */
const escapeHTML = (text) => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

export const createTodoHTML = (todo) => {
    if (!todo) throw new Error('A todo object is required');

    const { done, description, id, category = 'personal', dueDate = null } = todo;
    
    // Escapar descripción para prevenir XSS
    const safeDescription = escapeHTML(description);
    
    // Formatear fecha si existe
    let formattedDate = '';
    if (dueDate) {
        try {
            const date = new Date(dueDate);
            if (!isNaN(date.getTime())) {
                formattedDate = date.toLocaleDateString('es-ES', { 
                    day: '2-digit', 
                    month: '2-digit', 
                    year: 'numeric' 
                });
            }
        } catch (e) {
            console.warn('Error formateando fecha:', e);
        }
    }
    
    // Colores por categoría
    const categoryColors = {
        'trabajo': '#4A90E2',
        'personal': '#50C878',
        'urgente': '#FF6B6B',
        'otro': '#9B59B6'
    };
    const safeCategory = escapeHTML(category || 'personal');
    const categoryColor = categoryColors[safeCategory] || categoryColors['otro'];
    
    // Formatear fecha para input
    let dateInputValue = '';
    if (dueDate) {
        try {
            const date = new Date(dueDate);
            if (!isNaN(date.getTime())) {
                dateInputValue = date.toISOString().split('T')[0];
            }
        } catch (e) {
            console.warn('Error formateando fecha:', e);
        }
    }

    const html = `
    <div class="${done ? 'checked' : ''}" data-id="${id}">
        <div class="view">
            <input class="toggle" type="checkbox" ${done ? 'checked' : ''}>
            <label>
                <span class="todo-description">${safeDescription}</span>
                <span class="todo-category" style="background-color: ${categoryColor}">${safeCategory}</span>
                ${formattedDate ? `<span class="todo-date">📅 ${formattedDate}</span>` : ''}
            </label>
            <button class="edit-btn" title="Editar">✏️</button>
            <button class="destroy-btn" title="Eliminar">❌</button>
        </div>
        <div class="edit-container">
            <input class="edit" value="${safeDescription}" placeholder="Descripción">
            <div class="edit-options">
                <select class="edit-category">
                    <option value="personal" ${category === 'personal' ? 'selected' : ''}>Personal</option>
                    <option value="trabajo" ${category === 'trabajo' ? 'selected' : ''}>Trabajo</option>
                    <option value="urgente" ${category === 'urgente' ? 'selected' : ''}>Urgente</option>
                    <option value="otro" ${category === 'otro' ? 'selected' : ''}>Otro</option>
                </select>
                <input type="date" class="edit-date" value="${dateInputValue}" title="Fecha de vencimiento">
                <button class="save-edit-btn" title="Guardar">💾</button>
            </div>
        </div>
    </div>
    `;

    const liElement = document.createElement('li');
    liElement.innerHTML = html;
    liElement.setAttribute('data-id', id);

    if (todo.done) {
        liElement.classList.add('completed');
    }

    return liElement;
}
