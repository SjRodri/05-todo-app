import { v1 as uuid } from 'uuid';

export class Todo {
    /**
     * 
     * @param {String} description 
     * @param {String} category - Categoría del todo (trabajo, personal, urgente, otro)
     * @param {Date|String|null} dueDate - Fecha de vencimiento
     */
    constructor(description, category = 'personal', dueDate = null) {
        this.id = uuid();
        this.description = description;
        this.done = false;
        this.createdAt = new Date();
        this.category = category || 'personal';
        this.dueDate = dueDate ? (dueDate instanceof Date ? dueDate.toISOString() : dueDate) : null;
    }
}
