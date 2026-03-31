package com.attendance.controller;

import com.attendance.model.AttendanceRecord;
import com.attendance.model.Student;
import com.attendance.repository.AttendanceRepository;
import com.attendance.repository.StudentRepository;
import com.attendance.service.FaceRecognitionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "*")
public class AttendanceController {

    @Autowired
    private FaceRecognitionService faceService;

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private StudentRepository studentRepository;

    @PostMapping("/mark")
    public ResponseEntity<?> markAttendance(@RequestBody Map<String, String> payload) {
        String base64Image = payload.get("image");
        Long studentId = faceService.recognizeFace(base64Image);

        if (studentId == null) {
            return ResponseEntity.badRequest().body("Face not recognized.");
        }

        // Check for duplicate attendance today
        Optional<AttendanceRecord> existing = attendanceRepository.findByStudentIdAndDate(studentId, LocalDate.now());
        if (existing.isPresent()) {
            return ResponseEntity.ok("Attendance already marked for today.");
        }

        // Save new attendance
        Student student = studentRepository.findById(studentId).orElse(null);
        if (student != null) {
            AttendanceRecord record = new AttendanceRecord();
            record.setStudent(student);
            record.setDate(LocalDate.now());
            record.setTime(LocalTime.now());
            record.setStatus(AttendanceRecord.AttendanceStatus.PRESENT);
            
            attendanceRepository.save(record);
            return ResponseEntity.ok("Attendance marked for " + student.getName());
        }

        return ResponseEntity.badRequest().body("Student not found.");
    }
    
    @GetMapping("/date/{date}")
    public ResponseEntity<?> getAttendanceByDate(@PathVariable String date) {
        return ResponseEntity.ok(attendanceRepository.findByDate(LocalDate.parse(date)));
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllAttendance() {
        return ResponseEntity.ok(attendanceRepository.findAll());
    }
}
