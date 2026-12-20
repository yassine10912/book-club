package tn.isgb.bookclub.service;

import java.util.List;

import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import tn.isgb.bookclub.dto.AvisDto;
import tn.isgb.bookclub.dto.AvisRequest;
import tn.isgb.bookclub.exception.AccesRefuseException;
import tn.isgb.bookclub.exception.LivreNonValideException;
import tn.isgb.bookclub.exception.RequeteInvalideException;
import tn.isgb.bookclub.model.Avis;
import tn.isgb.bookclub.model.Livre;
import tn.isgb.bookclub.model.StatutLivre;
import tn.isgb.bookclub.repository.AvisRepository;
import tn.isgb.bookclub.repository.LecteurRepository;
import tn.isgb.bookclub.repository.LivreRepository;

@Service
public class AvisService {

    private final AvisRepository avisRepository;
    private final LecteurRepository lecteurRepository;
    private final LivreRepository livreRepository;

    public AvisService(AvisRepository avisRepository, LecteurRepository lecteurRepository,
            LivreRepository livreRepository) {
        this.avisRepository = avisRepository;
        this.lecteurRepository = lecteurRepository;
        this.livreRepository = livreRepository;
    }

    @Transactional(readOnly = true)
    public List<AvisDto> consulterAvisDuLivre(Long livreId) {
        Livre livre = trouverLivreValide(livreId);
        return avisRepository.findByLivre_IdOrderByDatePublicationDesc(livre.getId())
                .stream().map(this::versDto).toList();
    }

    @Transactional(readOnly = true)
    public List<AvisDto> consulterMesAvis(Long lecteurId) {
        verifierLecteur(lecteurId);
        return avisRepository.findByLecteur_IdOrderByDateModificationDesc(lecteurId)
                .stream().map(this::versDto).toList();
    }

    @Transactional
    public AvisDto publier(Long lecteurId, Long livreId, AvisRequest request) {
        var lecteur = verifierLecteur(lecteurId);
        Livre livre = trouverLivreValide(livreId);
        valider(request);
        if (avisRepository.findByLecteur_IdAndLivre_Id(lecteurId, livreId).isPresent()) {
            throw new RequeteInvalideException("Vous avez déjà publié un avis pour ce livre. Modifiez l'avis existant.");
        }
        Avis avis = new Avis();
        avis.setLecteur(lecteur);
        avis.setLivre(livre);
        avis.setNote(request.note());
        avis.setCommentaire(request.commentaire().trim());
        return versDto(avisRepository.save(avis));
    }

    @Transactional
    public AvisDto modifier(Long lecteurId, Long avisId, AvisRequest request) {
        Avis avis = trouverAvisProprietaire(lecteurId, avisId);
        valider(request);
        avis.setNote(request.note());
        avis.setCommentaire(request.commentaire().trim());
        return versDto(avisRepository.save(avis));
    }

    @Transactional
    public void supprimer(Long lecteurId, Long avisId) {
        avisRepository.delete(trouverAvisProprietaire(lecteurId, avisId));
    }

    private Avis trouverAvisProprietaire(Long lecteurId, Long avisId) {
        Avis avis = avisRepository.findById(avisId)
                .orElseThrow(() -> new EntityNotFoundException("Avis introuvable."));
        if (!avis.getLecteur().getId().equals(lecteurId)) {
            throw new AccesRefuseException("Vous ne pouvez modifier ou supprimer que vos propres avis.");
        }
        return avis;
    }

    private tn.isgb.bookclub.model.Lecteur verifierLecteur(Long lecteurId) {
        return lecteurRepository.findById(lecteurId)
                .orElseThrow(() -> new EntityNotFoundException("Lecteur introuvable."));
    }

    private Livre trouverLivreValide(Long livreId) {
        Livre livre = livreRepository.findById(livreId)
                .orElseThrow(() -> new EntityNotFoundException("Livre introuvable."));
        if (livre.getStatut() != StatutLivre.VALIDE) {
            throw new LivreNonValideException("Un avis ne peut être publié que pour un livre validé.");
        }
        return livre;
    }

    private void valider(AvisRequest request) {
        if (request == null || request.note() == null || request.note() < 1 || request.note() > 5) {
            throw new RequeteInvalideException("La note doit être comprise entre 1 et 5.");
        }
        if (request.commentaire() == null || request.commentaire().trim().length() < 10
                || request.commentaire().trim().length() > 1000) {
            throw new RequeteInvalideException("L'avis doit contenir entre 10 et 1000 caractères.");
        }
    }

    private AvisDto versDto(Avis avis) {
        return new AvisDto(avis.getId(), avis.getLivre().getId(), avis.getLivre().getTitre(),
                avis.getLivre().getAuteur(), avis.getLecteur().getId(), avis.getLecteur().getPrenom(),
                avis.getLecteur().getNom(), avis.getNote(), avis.getCommentaire(),
                avis.getDatePublication(), avis.getDateModification());
    }
}
