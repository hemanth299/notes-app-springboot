package com.namekart.notes.dto;

import lombok.Data;

@Data
public class NoteDto {
    private Long id;
    private String title;
    private String content;
    private Long userId;
    private Long version; // Important for optimistic locking
}