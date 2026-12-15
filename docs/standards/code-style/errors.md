# Errors

Part of the **code-style** standard, version 3.

## Why
An error says **where** it happened and **what it means** at that level. A low-level error that crosses a boundary unchanged leaks the details of the layer below (a driver, a table, a protocol) into the layers above, and couples them to it. Error boundaries keep each layer speaking its own language: each boundary catches what comes from below and wraps it in an error of its own, keeping the original as its cause, so nothing is lost and nothing leaks. An error swallowed in silence turns a failure into a mystery.

## Rules
- **CQ-21** Errors are specific to the module and the layer that throws them, typed, with a code. A generic error class is reused only as a **base class**, never thrown as is: each module throws its own subclasses (`OrderNotFound extends NotFoundError`).
- **CQ-36** Every layer is an **error boundary**: it catches the errors of the layer beneath it and wraps them in its own errors, with the original as their **cause** (`new OrderUnavailable({ cause })`). An error never crosses a boundary unwrapped: a driver's error never reaches a service, a service's error never reaches a client as is.
- **CQ-37** Each boundary handles errors in **one place** (one middleware, one handler, one wrapper per adapter), not with the same try/catch repeated in every function. The outermost boundary maps each error code to a response or a message for the user, and logs the whole chain of causes.
- **CQ-38** Every function declares the errors it can throw, its own and those it lets through, in the way its language provides: `@throws` in PHPDoc for PHP, `@throws` in TSDoc or JSDoc for TypeScript and JavaScript, the signature where the language has checked exceptions. The declaration is checked by a tool where one exists; a caller never has to read the body to know what can fail.
- **CQ-22** No silent catch. An error that is deliberately ignored says why in one comment.
