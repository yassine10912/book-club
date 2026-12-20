package tn.isgb.bookclub.service;

import java.time.LocalDateTime;
import java.util.List;

import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import tn.isgb.bookclub.dto.LivreDto;
import tn.isgb.bookclub.dto.LivreRequest;
import tn.isgb.bookclub.repository.AvisRepository;
import tn.isgb.bookclub.exception.AccesRefuseException;
import tn.isgb.bookclub.exception.RequeteInvalideException;
import tn.isgb.bookclub.model.Livre;
import tn.isgb.bookclub.model.StatutLivre;
import tn.isgb.bookclub.repository.FavoriRepository;
import tn.isgb.bookclub.repository.LectureRepository;
import tn.isgb.bookclub.repository.LecteurRepository;
import tn.isgb.bookclub.repository.LivreRepository;

/** Logique métier pour soumettre, modifier et supprimer ses propres livres. */
@Service
public class LivreGestionService {

    @Autowired
    private LivreRepository livreRepository;

    @Autowired
    private LecteurRepository lecteurRepository;

    @Autowired
    private FavoriRepository favoriRepository;

    @Autowired
    private LectureRepository lectureRepository;

    @Autowired
    private AvisRepository avisRepository;

    /** Retourne les livres d'un lecteur, y compris ceux qui attendent une décision. */
    @Transactional(readOnly = true)
    public List<LivreDto> consulterMesLivres(Long lecteurId) {
        verifierLecteurExiste(lecteurId);
        return livreRepository.findByLecteur_Id(lecteurId).stream()
                .map(this::convertirEnDto)
                .toList();
    }

    /** Soumet un livre au statut EN_ATTENTE pour qu'un administrateur l'examine. */
    @Transactional
    public LivreDto ajouterLivre(Long lecteurId, LivreRequest requete) {
        verifierLecteurExiste(lecteurId);
        verifierRequete(requete);

        Livre livre = new Livre();
        appliquerRequete(livre, requete);
        livre.setLecteur(lecteurRepository.getReferenceById(lecteurId));
        livre.setStatut(StatutLivre.EN_ATTENTE);

        return convertirEnDto(livreRepository.save(livre));
    }

    /** Modifie un livre appartenant au lecteur et le renvoie en validation. */
    @Transactional
    public LivreDto modifierLivre(Long lecteurId, Long livreId, LivreRequest requete) {
        verifierRequete(requete);
        Livre livre = rechercherLivre(livreId);
        verifierProprietaire(livre, lecteurId);

        appliquerRequete(livre, requete);
        livre.setStatut(StatutLivre.EN_ATTENTE);
        livre.setDateSoumission(LocalDateTime.now());

        return convertirEnDto(livreRepository.save(livre));
    }

    /** Supprime le livre du lecteur et les favoris qui lui sont associés. */
    @Transactional
    public void supprimerLivre(Long lecteurId, Long livreId) {
        Livre livre = rechercherLivre(livreId);
        verifierProprietaire(livre, lecteurId);

        favoriRepository.deleteByLivre_Id(livreId);
        lectureRepository.deleteByLivre_Id(livreId);
        avisRepository.deleteByLivre_Id(livreId);
        livreRepository.delete(livre);
    }

    private void verifierLecteurExiste(Long lecteurId) {
        if (!lecteurRepository.existsById(lecteurId)) {
            throw new EntityNotFoundException("Lecteur introuvable : " + lecteurId);
        }
    }

    private Livre rechercherLivre(Long livreId) {
        return livreRepository.findById(livreId)
                .orElseThrow(() -> new EntityNotFoundException("Livre introuvable : " + livreId));
    }

    private void verifierProprietaire(Livre livre, Long lecteurId) {
        if (!livre.getLecteur().getId().equals(lecteurId)) {
            throw new AccesRefuseException("Ce livre n'appartient pas à ce lecteur.");
        }
    }

    private void verifierRequete(LivreRequest requete) {
        if (requete == null
                || estVide(requete.getTitre())
                || estVide(requete.getAuteur())
                || estVide(requete.getDescription())
                || requete.getDescription().trim().length() < 5
                || requete.getTitre().trim().length() > 200
                || requete.getAuteur().trim().length() > 150
                || requete.getDescription().trim().length() > 2000) {
            throw new RequeteInvalideException(
                    "Le titre, l'auteur et une description de 5 à 2000 caractères sont obligatoires.");
        }
    }

    private boolean estVide(String valeur) {
        return valeur == null || valeur.isBlank();
    }

    private void appliquerRequete(Livre livre, LivreRequest requete) {
        livre.setTitre(requete.getTitre().trim());
        livre.setAuteur(requete.getAuteur().trim());
        livre.setDescription(requete.getDescription().trim());
    }

    private LivreDto convertirEnDto(Livre livre) {
        return new LivreDto(
                livre.getId(),
                livre.getTitre(),
                livre.getAuteur(),
                livre.getDescription(),
                livre.getStatut().name(),
                livre.getDateSoumission());
    }
}
