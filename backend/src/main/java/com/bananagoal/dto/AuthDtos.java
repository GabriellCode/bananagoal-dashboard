package com.bananagoal.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank(message = "Informe seu nome.")
            @Size(min = 2, max = 120, message = "O nome deve ter entre 2 e 120 caracteres.")
            String name,

            @NotBlank(message = "Informe seu e-mail.")
            @Email(message = "E-mail inválido.")
            String email,

            @NotBlank(message = "Informe uma senha.")
            @Size(min = 6, max = 100, message = "A senha deve ter pelo menos 6 caracteres.")
            String password
    ) {}

    public record LoginRequest(
            @NotBlank(message = "Informe seu e-mail.")
            @Email(message = "E-mail inválido.")
            String email,

            @NotBlank(message = "Informe sua senha.")
            String password
    ) {}

    public record UserSummary(
            Long id,
            String name,
            String email
    ) {}

    public record AuthResponse(
            String token,
            UserSummary user
    ) {}
}
