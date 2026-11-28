package com.university.employment.entity;
import jakarta.persistence.*;
@Entity @Table(name="student")
public class Student {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(name="student_no", nullable=false, unique=true) private String studentNo;
 private String name; private String gender; private String college; private String major;
 @Column(name="class_name") private String className;
 @Column(name="graduation_year") private Integer graduationYear;
 private String phone; private String email;
 public Long getId(){return id;} public void setId(Long v){id=v;}
 public String getStudentNo(){return studentNo;} public void setStudentNo(String v){studentNo=v;}
 public String getName(){return name;} public void setName(String v){name=v;}
 public String getGender(){return gender;} public void setGender(String v){gender=v;}
 public String getCollege(){return college;} public void setCollege(String v){college=v;}
 public String getMajor(){return major;} public void setMajor(String v){major=v;}
 public String getClassName(){return className;} public void setClassName(String v){className=v;}
 public Integer getGraduationYear(){return graduationYear;} public void setGraduationYear(Integer v){graduationYear=v;}
 public String getPhone(){return phone;} public void setPhone(String v){phone=v;}
 public String getEmail(){return email;} public void setEmail(String v){email=v;}
}
