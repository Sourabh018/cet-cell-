package com.examprep.result;

import com.examprep.exam.Exam;
import com.examprep.exam.ExamAttempt;
import com.examprep.exam.ExamAttemptRepository;
import com.examprep.exam.ExamQuestion;
import com.examprep.exam.ExamStatus;
import com.examprep.exam.Topic;
import com.examprep.question.Question;
import com.examprep.result.dto.ResultDTO;
import com.examprep.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

/**
 * Locks down chapter-wise scoring: 1 mark per correct answer, no negative marking.
 * If scoring rules change later (e.g. full CET mock marking), update these tests on purpose.
 */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ResultServiceTest {

    @Mock ResultRepository resultRepository;
    @Mock ExamAttemptRepository examAttemptRepository;
    @InjectMocks ResultService resultService;

    private User student;
    private Topic topic;
    private Exam exam;
    private ExamAttempt attempt;
    private UUID attemptId;
    private final List<Question> questions = new ArrayList<>();

    @BeforeEach
    void setUp() {
        attemptId = UUID.randomUUID();
        student = User.builder().id(UUID.randomUUID()).email("s@test.com").build();
        topic = Topic.builder().id(UUID.randomUUID()).name("Kinetic Theory").build();
        exam = Exam.builder().id(UUID.randomUUID()).title("Test").build();
        exam.setExamQuestions(new ArrayList<>());
        attempt = ExamAttempt.builder()
                .id(attemptId)
                .exam(exam)
                .student(student)
                .answers(new HashMap<>())
                .status(ExamStatus.SUBMITTED)
                .startedAt(LocalDateTime.now().minusMinutes(10))
                .submittedAt(LocalDateTime.now())
                .build();

        when(resultRepository.findByAttemptIdWithDetails(attemptId)).thenReturn(Optional.empty());
        when(examAttemptRepository.findByIdWithExamDetails(attemptId)).thenReturn(Optional.of(attempt));
        when(resultRepository.save(any(Result.class))).thenAnswer(inv -> {
            Result r = inv.getArgument(0);
            r.setCreatedAt(LocalDateTime.now());
            return r;
        });
    }

    /** Adds a question whose correct answer is original option "A". Displayed options are not shuffled. */
    private Question addQuestion(int order) {
        Question q = Question.builder()
                .id(UUID.randomUUID())
                .topic(topic)
                .questionText("Q" + order)
                .optionA("a").optionB("b").optionC("c").optionD("d")
                .correctAnswer("A")
                .build();
        Map<String, String> shuffled = new HashMap<>();
        shuffled.put("A", "A");
        shuffled.put("B", "B");
        shuffled.put("C", "C");
        shuffled.put("D", "D");
        ExamQuestion eq = ExamQuestion.builder()
                .exam(exam).question(q).questionOrder(order).shuffledOptions(shuffled).build();
        exam.getExamQuestions().add(eq);
        exam.setTotalQuestions(exam.getExamQuestions().size());
        questions.add(q);
        return q;
    }

    private void answer(Question q, String shuffledOption) {
        attempt.getAnswers().put(q.getId().toString(), shuffledOption);
    }

    @Test
    void allCorrect_givesFullMarks() {
        for (int i = 1; i <= 4; i++) answer(addQuestion(i), "A");

        ResultDTO r = resultService.calculateAndSaveResult(attemptId, student);

        assertEquals(4, r.getCorrect());
        assertEquals(0, r.getWrong());
        assertEquals(0, r.getSkipped());
        assertEquals(4.0, r.getFinalScore());
        assertEquals(4.0, r.getMaxScore());
        assertEquals(100.0, r.getPercentage());
    }

    @Test
    void mixedAnswers_countedCorrectly_noNegativeMarking() {
        Question q1 = addQuestion(1);
        Question q2 = addQuestion(2);
        Question q3 = addQuestion(3);
        addQuestion(4); // skipped
        answer(q1, "A"); // correct
        answer(q2, "A"); // correct
        answer(q3, "B"); // wrong

        ResultDTO r = resultService.calculateAndSaveResult(attemptId, student);

        assertEquals(3, r.getAttempted());
        assertEquals(2, r.getCorrect());
        assertEquals(1, r.getWrong());
        assertEquals(1, r.getSkipped());
        assertEquals(0.0, r.getNegativeMarks());
        assertEquals(2.0, r.getFinalScore());
        assertEquals(50.0, r.getPercentage());
    }

    @Test
    void nothingAnswered_scoresZero() {
        addQuestion(1);
        addQuestion(2);

        ResultDTO r = resultService.calculateAndSaveResult(attemptId, student);

        assertEquals(0, r.getAttempted());
        assertEquals(2, r.getSkipped());
        assertEquals(0.0, r.getFinalScore());
        assertEquals(0.0, r.getPercentage());
    }

    @Test
    void blankAnswer_countsAsSkipped() {
        answer(addQuestion(1), "  ");

        ResultDTO r = resultService.calculateAndSaveResult(attemptId, student);

        assertEquals(1, r.getSkipped());
        assertEquals(0, r.getAttempted());
    }

    @Test
    void shuffledOptions_areMappedBackToOriginalAnswer() {
        Question q = addQuestion(1);
        // On screen option "C" is the original "A" (the correct one)
        Map<String, String> shuffled = exam.getExamQuestions().get(0).getShuffledOptions();
        shuffled.put("A", "B");
        shuffled.put("B", "C");
        shuffled.put("C", "A");
        shuffled.put("D", "D");
        answer(q, "C");

        ResultDTO r = resultService.calculateAndSaveResult(attemptId, student);

        assertEquals(1, r.getCorrect());
        assertEquals(1.0, r.getFinalScore());
    }

    @Test
    void topicScore_isBuiltPerTopic() {
        Question q1 = addQuestion(1);
        addQuestion(2);
        answer(q1, "A");

        ResultDTO r = resultService.calculateAndSaveResult(attemptId, student);

        assertEquals(1, r.getTopicScores().size());
        assertEquals(2, r.getTopicScores().get(0).getTotalQuestions());
        assertEquals(1, r.getTopicScores().get(0).getCorrect());
        assertEquals(50.0, r.getTopicScores().get(0).getAccuracyPercentage());
    }

    @Test
    void otherStudent_cannotCalculateResult() {
        addQuestion(1);
        User intruder = User.builder().id(UUID.randomUUID()).build();

        assertThrows(RuntimeException.class,
                () -> resultService.calculateAndSaveResult(attemptId, intruder));
    }

    @Test
    void examNotSubmitted_cannotCalculateResult() {
        addQuestion(1);
        attempt.setStatus(ExamStatus.ACTIVE);

        assertThrows(RuntimeException.class,
                () -> resultService.calculateAndSaveResult(attemptId, student));
    }
}
