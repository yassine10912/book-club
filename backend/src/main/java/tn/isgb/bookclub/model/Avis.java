package tn.isgb.bookclub.model;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/** A reader's single review for a validated book. */
@Entity
@Table(name = "avis", uniqueConstraints = @UniqueConstraint(
        name = "uk_avis_lecteur_livre", columnNames = {"lecteur_id", "livre_id"}))
@Getter
@Setter
@NoArgsConstructor
@EqualsAndHashCode(exclude = {"lecteur", "livre"})
@ToString(exclude = {"lecteur", "livre"})
public class Avis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "lecteur_id", nullable = false)
    private Lecteur lecteur;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "livre_id", nullable = false)
    private Livre livre;

    @Column(nullable = false)
    private int note;

    @Column(nullable = false, length = 1000)
    private String commentaire;

    @Column(name = "date_publication", nullable = false)
    private LocalDateTime datePublication;

    @Column(name = "date_modification", nullable = false)
    private LocalDateTime dateModification;

    @PrePersist
    void initialiserDates() {
        LocalDateTime maintenant = LocalDateTime.now();
        if (datePublication == null) datePublication = maintenant;
        dateModification = maintenant;
    }

    @PreUpdate
    void actualiserDateModification() {
        dateModification = LocalDateTime.now();
    }
}
