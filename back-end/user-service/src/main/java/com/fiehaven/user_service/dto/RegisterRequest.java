
package com.fiehaven.user_service.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RegisterRequest {

    @NotBlank
    @Size(min = 3, max = 30)
    private String userName;

    @NotBlank
    @Size(min = 2, max = 100)
    private String fullName;

    @NotBlank
    @Email
    private String email;

    @NotBlank
    private String phoneNumber;

    @NotBlank
    @Size(min = 8, max = 44)
    private String password;

    

    public void setUserName(String userName){
        this.userName = userName ;
    }
    public void setFullName(String fullName){
        this.fullName = fullName ;
    }
    public void setPhoneNumber(String phoneNumber){
        this.phoneNumber = phoneNumber ;
    }
    public void setEmail(String email){
        this.email = email ;
    }
    public void setPassword(String password){
        this.password = password ;
    }




    public String getUserName(){
        return userName ;
    }
    public String getFullName(){
        return fullName ;
    }
     public String getPhoneNumber(){
        return phoneNumber ;
    }
     public String getEmail(){
        return email ;
    }
     public String getPassword(){
        return password ;
    }



    
}
