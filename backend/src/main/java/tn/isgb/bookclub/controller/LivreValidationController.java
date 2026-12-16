package tn.isgb.bookclub.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import tn.isgb.bookclub.dto.LivreSoumisDto;
import tn.isgb.bookclub.service.LivreValidationService;

/** Endpoints d'administration pour les livres soumis a validation. */
@RestController
@RequestMapping("/api/admin/livres")
public class LivreValidationController {

    @Autowired
    private LivreValidationService livreValidationService;

    /** Liste les livres en attente de validation. */
    @GetMapping("/en-attente")
    public ResponseEntity<List<LivreSoumisDto>> consulterLivresEnAttente() {
        // TODO Securite : restreindre cet endpoint au role ADMIN quand l'authentification sera integree.
        return ResponseEntity.ok(livreValidationService.consulterLivresEnAttente());
    }

    /** Valide le livre identifie. */
    @PatchMapping("/{livreId}/valider")
    public ResponseEntity<Void> validerLivre(@PathVariable Long livreId) {
        // TODO Securite : restreindre cet endpoint au role ADMIN quand l'authentification sera integree.
        livreValidationService.validerLivre(livreId);
        return ResponseEntity.noContent().build();
    }

    /** Refuse le livre identifié tout en conservant la soumission. */
    @PatchMapping("/{livreId}/refuser")
    public ResponseEntity<Void> refuserLivre(@PathVariable Long livreId) {
        // TODO Sécurité : restreindre cet endpoint au rôle ADMIN quand l'authentification sera intégrée.
        livreValidationService.refuserLivre(livreId);
        return ResponseEntity.noContent().build();
    }
}
