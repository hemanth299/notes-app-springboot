package com.namekart.notes.service;

import com.namekart.notes.dto.NoteDto;
import com.namekart.notes.model.Note;
import com.namekart.notes.model.User;
import com.namekart.notes.repository.NoteRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NoteService {

    private final NoteRepository noteRepository;

    public NoteDto createNote(NoteDto noteDto, User user) {
        Note note = new Note();
        note.setTitle(noteDto.getTitle());
        note.setContent(noteDto.getContent());
        note.setUser(user);
        Note savedNote = noteRepository.save(note);
        return convertToDto(savedNote);
    }

    public List<NoteDto> getAllNotesForUser(User user) {
        return noteRepository.findByUserId(user.getId())
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public NoteDto getNoteById(Long id, User user) {
        Note note = findNoteByIdAndUser(id, user);
        return convertToDto(note);
    }

    public NoteDto updateNote(Long id, NoteDto noteDto, User user) {
        Note note = findNoteByIdAndUser(id, user);

        // This check is crucial for optimistic locking
        if (!note.getVersion().equals(noteDto.getVersion())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Note has been modified by another user.");
        }

        note.setTitle(noteDto.getTitle());
        note.setContent(noteDto.getContent());
        Note updatedNote = noteRepository.save(note);
        return convertToDto(updatedNote);
    }

    public void deleteNote(Long id, User user) {
        Note note = findNoteByIdAndUser(id, user);
        noteRepository.delete(note);
    }

    private Note findNoteByIdAndUser(Long id, User user) {
        return noteRepository.findById(id)
                .filter(n -> n.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Note not found"));
    }

    private NoteDto convertToDto(Note note) {
        NoteDto dto = new NoteDto();
        dto.setId(note.getId());
        dto.setTitle(note.getTitle());
        dto.setContent(note.getContent());
        dto.setUserId(note.getUser().getId());
        dto.setVersion(note.getVersion());
        return dto;
    }
}