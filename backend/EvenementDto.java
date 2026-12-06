package tn.isgb.bookclub.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Données échangées avec le frontend pour consulter et gérer un événement. */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EvenementDto {

    private Long id;
    private String titre;
    private String description;
    private LocalDateTime date;
    private String lieu;
}
