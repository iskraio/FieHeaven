
package com.fiehaven.user_service.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class LoginRequest {

    @NotBlank
    @Email
    private String email;

    @NotBlank
    @Size(min = 1, max = 44)
    private String password;

    public void setEmail(String email){
        this.email = email ;
    }
    public void setPassword(String password){
        this.password = password ;
    }
    public String getEmail(){
        return email ;
    }
     public String getPassword(){
        return password ;
    }


    
}
