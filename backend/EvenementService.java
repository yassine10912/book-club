package tn.isgb.bookclub.service;

import java.time.LocalDateTime;
import java.util.List;

import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import tn.isgb.bookclub.dto.EvenementDto;
import tn.isgb.bookclub.exception.RequeteInvalideException;
import tn.isgb.bookclub.model.Evenement;
import tn.isgb.bookclub.repository.EvenementRepository;

/** Logique métier de consultation et de gestion des événements. */
@Service
public class EvenementService {

    @Autowired
    private EvenementRepository evenementRepository;

    /** Retourne les événements qui n'ont pas encore eu lieu. */
    @Transactional(readOnly = true)
    public List<EvenementDto> consulterEvenementsAVenir() {
        return evenementRepository.findByDateGreaterThanEqualOrderByDateAsc(LocalDateTime.now())
                .stream()
                .map(this::convertirEnDto)
                .toList();
    }

    /** Retourne tous les événements, y compris ceux déjà passés, pour l'administration. */
    @Transactional(readOnly = true)
    public List<EvenementDto> consulterTousLesEvenements() {
        return evenementRepository.findAllByOrderByDateAsc()
                .stream()
                .map(this::convertirEnDto)
                .toList();
    }

    /** Enregistre un nouvel événement. */
    @Transactional
    public EvenementDto ajouterEvenement(EvenementDto evenementDto) {
        verifierEvenement(evenementDto);
        Evenement evenement = convertirEnEntite(evenementDto);
        evenement.setId(null);
        return convertirEnDto(evenementRepository.save(evenement));
    }

    /** Modifie un événement existant. */
    @Transactional
    public EvenementDto modifierEvenement(Long evenementId, EvenementDto evenementDto) {
        verifierEvenement(evenementDto);
        Evenement evenement = evenementRepository.findById(evenementId)
                .orElseThrow(() -> new EntityNotFoundException("Événement introuvable : " + evenementId));

        evenement.setTitre(evenementDto.getTitre().trim());
        evenement.setDescription(evenementDto.getDescription().trim());
        evenement.setDate(evenementDto.getDate());
        evenement.setLieu(evenementDto.getLieu().trim());
        return convertirEnDto(evenementRepository.save(evenement));
    }

    /** Supprime l'événement identifié. */
    @Transactional
    public void supprimerEvenement(Long evenementId) {
        Evenement evenement = evenementRepository.findById(evenementId)
                .orElseThrow(() -> new EntityNotFoundException("Événement introuvable : " + evenementId));
        evenementRepository.delete(evenement);
    }

    private void verifierEvenement(EvenementDto evenementDto) {
        if (evenementDto == null
                || evenementDto.getTitre() == null || evenementDto.getTitre().isBlank()
                || evenementDto.getDescription() == null || evenementDto.getDescription().isBlank()
                || evenementDto.getDate() == null
                || evenementDto.getLieu() == null || evenementDto.getLieu().isBlank()) {
            throw new RequeteInvalideException(
                    "Le titre, la description, la date et le lieu sont obligatoires.");
        }
    }

    private EvenementDto convertirEnDto(Evenement evenement) {
        return new EvenementDto(
                evenement.getId(),
                evenement.getTitre(),
                evenement.getDescription(),
                evenement.getDate(),
                evenement.getLieu());
    }

    private Evenement convertirEnEntite(EvenementDto evenementDto) {
        Evenement evenement = new Evenement();
        evenement.setTitre(evenementDto.getTitre().trim());
        evenement.setDescription(evenementDto.getDescription().trim());
        evenement.setDate(evenementDto.getDate());
        evenement.setLieu(evenementDto.getLieu().trim());
        return evenement;
    }
}
