package tn.isgb.bookclub.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import tn.isgb.bookclub.model.Avis;

@Repository
public interface AvisRepository extends JpaRepository<Avis, Long> {

    @EntityGraph(attributePaths = {"lecteur", "livre"})
    List<Avis> findByLivre_IdOrderByDatePublicationDesc(Long livreId);

    @EntityGraph(attributePaths = {"lecteur", "livre"})
    List<Avis> findByLecteur_IdOrderByDateModificationDesc(Long lecteurId);

    Optional<Avis> findByLecteur_IdAndLivre_Id(Long lecteurId, Long livreId);

    void deleteByLivre_Id(Long livreId);
}
