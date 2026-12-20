package tn.isgb.bookclub.dto;

import java.time.LocalDateTime;

/** Public review details, without private account data. */
public record AvisDto(
        Long avisId,
        Long livreId,
        String livreTitre,
        String livreAuteur,
        Long lecteurId,
        String lecteurPrenom,
        String lecteurNom,
        int note,
        String commentaire,
        LocalDateTime datePublication,
        LocalDateTime dateModification) {
}
