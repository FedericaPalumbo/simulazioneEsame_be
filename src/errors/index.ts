import { validationHandler } from './validation-error';
import { genericErrorHandler } from "./generic";
import { notFoundHandler } from "./not-found.error";
import { unauthorizedHandler } from "./unauthorized.error";

// L'ordine conta: gli handler specifici prima, il generico (500) per ultimo
export const errorHandlers = [validationHandler, notFoundHandler, unauthorizedHandler, genericErrorHandler];
