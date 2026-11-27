package com.bananagoal.config;

import com.bananagoal.model.*;
import com.bananagoal.repository.GoalRepository;
import com.bananagoal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final GoalRepository goalRepository;
    private final PasswordEncoder passwordEncoder;
    private final boolean seedDemo;

    public DataInitializer(
            UserRepository userRepository,
            GoalRepository goalRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed-demo:true}") boolean seedDemo
    ) {
        this.userRepository = userRepository;
        this.goalRepository = goalRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedDemo = seedDemo;
    }

    @Override
    public void run(String... args) {
        if (!seedDemo) return;

        String demoEmail = "demo@bananagoal.app";
        if (userRepository.existsByEmailIgnoreCase(demoEmail)) return;

        User demo = new User("Ana Banana", demoEmail, passwordEncoder.encode("banana123"));
        demo = userRepository.save(demo);

        LocalDate today = LocalDate.now();

        Goal g1 = createGoal(demo, "Estudar para as provas", "Revisar arquitetura Java, Spring Security e banco de dados relacional para fechar o semestre com tranquilidade.",
                "Estudos", "📚", Priority.HIGH, today.minusDays(5), today.plusDays(2), List.of(
                        new ChecklistItem("Resumir Spring Boot & JWT", true, 0),
                        new ChecklistItem("Praticar consultas SQL no PostgreSQL", true, 1),
                        new ChecklistItem("Resolver lista de exercícios de redes", true, 2),
                        new ChecklistItem("Fazer simulado cronometrado", true, 3),
                        new ChecklistItem("Revisar anotações finais", false, 4)
                ));

        Goal g2 = createGoal(demo, "Movimentar o corpo", "Manter constância de treinos leves e caminhadas ao ar livre 4 vezes por semana.",
                "Saúde", "🏃", Priority.MEDIUM, today.minusDays(10), today.plusDays(5), List.of(
                        new ChecklistItem("Treino de segunda-feira (40 min)", true, 0),
                        new ChecklistItem("Caminhada de quarta-feira", true, 1),
                        new ChecklistItem("Alongamento e mobilidade", false, 2),
                        new ChecklistItem("Corrida leve no sábado", false, 3)
                ));

        Goal g3 = createGoal(demo, "Organizar finanças do mês", "Revisar assinaturas recorrentes, separar reserva de emergência e definir orçamento semanal.",
                "Finanças", "💰", Priority.HIGH, today.minusDays(4), today.plusDays(1), List.of(
                        new ChecklistItem("Listar despesas fixas", true, 0),
                        new ChecklistItem("Cancelar assinaturas não utilizadas", true, 1),
                        new ChecklistItem("Transferir 15% para reserva", false, 2)
                ));

        Goal g4 = createGoal(demo, "Ler livro de hábitos atômicos", "Ler 15 páginas por dia antes de dormir sem celular por perto.",
                "Leitura", "📖", Priority.LOW, today.minusDays(12), today.plusDays(14), List.of(
                        new ChecklistItem("Capítulos 1 a 5", true, 0),
                        new ChecklistItem("Capítulos 6 a 10", true, 1),
                        new ChecklistItem("Capítulos 11 a 15", false, 2),
                        new ChecklistItem("Anotar 3 aprendizados práticos", false, 3)
                ));

        Goal g5 = createGoal(demo, "Publicar portfólio no GitHub", "Finalizar README, screenshots e deploy dos principais projetos full stack.",
                "Carreira", "🚀", Priority.HIGH, today.minusDays(8), today.minusDays(1), List.of(
                        new ChecklistItem("Atualizar bio e projetos fixados", true, 0),
                        new ChecklistItem("Escrever documentação do BananaGoal", false, 1)
                ));

        Goal g6 = createGoal(demo, "Beber 2L de água por 7 dias", "Completar a semana inteira batendo a meta diária de hidratação.",
                "Saúde", "💧", Priority.MEDIUM, today.minusDays(9), today.minusDays(2), List.of(
                        new ChecklistItem("Dias 1 a 3 concluídos", true, 0),
                        new ChecklistItem("Dias 4 a 7 concluídos", true, 1)
                ));

        Goal g7 = createGoal(demo, "Planejar viagem de férias", "Pesquisar hospedagem, roteiro econômico e checklist de bagagem.",
                "Pessoal", "✈️", Priority.LOW, today.plusDays(1), today.plusDays(22), List.of(
                        new ChecklistItem("Definir destino e datas", true, 0),
                        new ChecklistItem("Comparar passagens", false, 1),
                        new ChecklistItem("Reservar hospedagem", false, 2)
                ));

        goalRepository.saveAll(List.of(g1, g2, g3, g4, g5, g6, g7));
    }

    private Goal createGoal(
            User user,
            String title,
            String description,
            String category,
            String icon,
            Priority priority,
            LocalDate startDate,
            LocalDate dueDate,
            List<ChecklistItem> items
    ) {
        Goal goal = new Goal();
        goal.setUser(user);
        goal.setTitle(title);
        goal.setDescription(description);
        goal.setCategory(category);
        goal.setIcon(icon);
        goal.setPriority(priority);
        goal.setStartDate(startDate);
        goal.setDueDate(dueDate);
        for (ChecklistItem item : items) {
            goal.addChecklistItem(item);
        }
        goal.recalculateProgress();
        return goal;
    }
}
