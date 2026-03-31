package com.attendance.service;

import nu.pattern.OpenCV;
import org.opencv.core.*;
import org.opencv.face.LBPHFaceRecognizer;
import org.opencv.imgcodecs.Imgcodecs;
import org.opencv.imgproc.Imgproc;
import org.opencv.objdetect.CascadeClassifier;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.io.File;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;

@Service
public class FaceRecognitionService {

    private CascadeClassifier faceDetector;
    private LBPHFaceRecognizer faceRecognizer;
    private final String FACE_DATA_DIR = "face_data/";
    private final String TRAINED_MODEL_PATH = "trained_model.yml";

    @PostConstruct
    public void init() {
        OpenCV.loadLocally();
        // Face Detector from Haar Cascade
        faceDetector = new CascadeClassifier("haarcascade_frontalface_default.xml");
        
        // LBPH Recognizer for Java
        faceRecognizer = LBPHFaceRecognizer.create();
        
        File dir = new File(FACE_DATA_DIR);
        if (!dir.exists()) dir.mkdirs();

        // Load existing model if present
        if (new File(TRAINED_MODEL_PATH).exists()) {
            faceRecognizer.read(TRAINED_MODEL_PATH);
        } else {
            reTrain(); // Train initially if data exists
        }
    }

    public boolean registerFace(Long studentId, String base64Image) {
        try {
            Mat imageMat = decodeBase64ToMat(base64Image);
            MatOfRect faceDetections = new MatOfRect();
            faceDetector.detectMultiScale(imageMat, faceDetections);

            if (faceDetections.toArray().length > 0) {
                Rect rect = faceDetections.toArray()[0];
                Mat croppedFace = new Mat(imageMat, rect);
                Imgproc.cvtColor(croppedFace, croppedFace, Imgproc.COLOR_BGR2GRAY);
                Imgproc.resize(croppedFace, croppedFace, new Size(200, 200));

                String studentDir = FACE_DATA_DIR + studentId + "/";
                new File(studentDir).mkdirs();
                
                String path = studentDir + System.currentTimeMillis() + ".jpg";
                Imgcodecs.imwrite(path, croppedFace);
                
                // Retrain whenever a new face is added (for simplicity)
                reTrain();
                return true;
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return false;
    }

    public void reTrain() {
        List<Mat> images = new ArrayList<>();
        List<Integer> labels = new ArrayList<>();
        
        File rootDir = new File(FACE_DATA_DIR);
        File[] studentDirs = rootDir.listFiles(File::isDirectory);
        
        if (studentDirs == null || studentDirs.length == 0) return;

        for (File studentDir : studentDirs) {
            int studentId = Integer.parseInt(studentDir.getName());
            File[] faceFiles = studentDir.listFiles((dir, name) -> name.endsWith(".jpg"));
            
            if (faceFiles != null) {
                for (File faceFile : faceFiles) {
                    Mat face = Imgcodecs.imread(faceFile.getAbsolutePath(), Imgcodecs.IMREAD_GRAYSCALE);
                    images.add(face);
                    labels.add(studentId);
                }
            }
        }

        if (!images.isEmpty()) {
            MatOfInt labelsMat = new MatOfInt();
            int[] labelsArray = labels.stream().mapToInt(i -> i).toArray();
            labelsMat.fromArray(labelsArray);
            
            faceRecognizer.train(images, labelsMat);
            faceRecognizer.save(TRAINED_MODEL_PATH);
        }
    }

    public Long recognizeFace(String base64Image) {
        try {
            Mat imageMat = decodeBase64ToMat(base64Image);
            Mat grayMat = new Mat();
            Imgproc.cvtColor(imageMat, grayMat, Imgproc.COLOR_BGR2GRAY);
            
            MatOfRect faceDetections = new MatOfRect();
            faceDetector.detectMultiScale(grayMat, faceDetections);

            if (faceDetections.toArray().length > 0) {
                Rect rect = faceDetections.toArray()[0];
                Mat face = new Mat(grayMat, rect);
                Imgproc.resize(face, face, new Size(200, 200));

                int[] label = new int[1];
                double[] confidence = new double[1];
                faceRecognizer.predict(face, label, confidence);

                // Lower confidence is better in LBPH (distance). Threshold around 80.
                if (confidence[0] < 80) {
                    return (long) label[0];
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return null;
    }

    private Mat decodeBase64ToMat(String base64Image) {
        if (base64Image.contains(",")) base64Image = base64Image.split(",")[1];
        byte[] imageBytes = Base64.getDecoder().decode(base64Image);
        return Imgcodecs.imdecode(new MatOfByte(imageBytes), Imgcodecs.IMREAD_COLOR);
    }
}
