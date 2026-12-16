package tn.isgb.bookclub.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import tn.isgb.bookclub.model.Evenement;

/** Accès aux événements enregistrés. */
@Repository
public interface EvenementRepository extends JpaRepository<Evenement, Long> {

    /** Événements à venir, du plus proche au plus éloigné. */
    List<Evenement> findByDateGreaterThanEqualOrderByDateAsc(LocalDateTime maintenant);

    /** Tous les événements pour l'écran d'administration. */
    List<Evenement> findAllByOrderByDateAsc();
}
