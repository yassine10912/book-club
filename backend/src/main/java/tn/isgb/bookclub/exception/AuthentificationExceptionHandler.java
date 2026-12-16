package tn.isgb.bookclub.exception;

import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** Maps account registration and login failures to readable API responses. */
@RestControllerAdvice
public class AuthentificationExceptionHandler {

    @ExceptionHandler(CompteDejaExistantException.class)
    ResponseEntity<ApiErrorResponse> compteDejaExistant(CompteDejaExistantException exception) {
        return error(HttpStatus.CONFLICT, exception.getMessage());
    }

    @ExceptionHandler(RequeteInvalideException.class)
    ResponseEntity<ApiErrorResponse> requeteInvalide(RequeteInvalideException exception) {
        return error(HttpStatus.BAD_REQUEST, exception.getMessage());
    }

    @ExceptionHandler(AuthenticationException.class)
    ResponseEntity<ApiErrorResponse> authentificationRefusee(AuthenticationException exception) {
        return error(HttpStatus.UNAUTHORIZED, "Adresse e-mail ou mot de passe incorrect.");
    }

    private ResponseEntity<ApiErrorResponse> error(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(
                new ApiErrorResponse(status.value(), message, LocalDateTime.now()));
    }
}
