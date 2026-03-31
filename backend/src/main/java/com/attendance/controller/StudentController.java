package com.attendance.controller;

import com.attendance.model.Student;
import com.attendance.repository.StudentRepository;
import com.attendance.service.FaceRecognitionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "*")
public class StudentController {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private FaceRecognitionService faceService;

    @PostMapping("/register")
    public ResponseEntity<?> registerStudent(@RequestBody Student student) {
        Student savedStudent = studentRepository.save(student);
        return ResponseEntity.ok(savedStudent);
    }
}

// Controller for faces
@RestController
@RequestMapping("/api/faces")
@CrossOrigin(origins = "*")
class FaceController {

    @Autowired
    private FaceRecognitionService faceService;

    @PostMapping("/register")
    public ResponseEntity<?> registerFace(@RequestParam Long studentId, @RequestBody Map<String, String> payload) {
        String base64Image = payload.get("image");
        boolean success = faceService.registerFace(studentId, base64Image);
        
        if (success) {
            return ResponseEntity.ok("Face registered successfully.");
        } else {
            return ResponseEntity.badRequest().body("No face detected or error processing image.");
        }
    }
}
