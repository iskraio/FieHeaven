
package com.fiehaven.user_service.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

public class UpdateUserRequest {

    @Size(min = 3, max = 30)
    private String userName;

    @Size(min = 2, max = 100)
    private String fullName;

    @Email
    private String email;

    private String phoneNumber;

    public UpdateUserRequest() {
    }

    public void setUserName(String userName){
        this.userName = userName ;
    }
    public void setPhoneNumber(String phoneNumber){
        this.phoneNumber = phoneNumber ;
    }
    public void setEmail(String email){
        this.email = email ;
    }
    public void setFullName(String fullName){
        this.fullName = fullName ;
    }
    
    
    public String getPhoneNumber(){
        return phoneNumber ;
    }
     public String getEmail(){
        return email ;
    }
    public String getUserName(){
        return userName ;
    }

    public String getFullName(){
        return fullName ;
 
    }

}
