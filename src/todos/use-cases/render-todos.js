import { Todo } from "../models/todo.model";
import { createTodoHTML } from "./create-todo-html";

/**
 * Render todos in the specified HTML element.
 * @param {String} elementId - The selector for the HTML element.
 * @param {Todo[]} todos - Array of Todo objects.
 */
export const renderTodos = (elementId, todos = []) => {
    // Ensure elementId is a valid selector
    const element = document.querySelector(elementId);

    if (!element) {
        throw new Error(`Element ${elementId} not found`);
    }

    // Clear the current content
    element.innerHTML = '';

    // Append each todo as a child element
    todos.forEach(todo => {
        element.append(createTodoHTML(todo));
    });
}
