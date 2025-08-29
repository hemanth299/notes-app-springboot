package com.namekart.notes.dto;

import lombok.AllArgsConstructor; // Add this import
import lombok.Data;
import lombok.NoArgsConstructor; // Also good practice to add this

@Data
@NoArgsConstructor // Add this
@AllArgsConstructor // This is the required fix
public class AuthResponse {
    private String token;
}