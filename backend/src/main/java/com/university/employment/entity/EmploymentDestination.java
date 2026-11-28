package com.university.employment.entity;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
@Entity @Table(name="employment_destination")
public class EmploymentDestination {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(name="student_id", nullable=false) private Long studentId;
 @Column(name="destination_type", nullable=false) private String destinationType;
 @Column(name="company_name") private String companyName;
 private String industry;
 @Column(name="work_region") private String workRegion;
 @Column(name="position_name") private String positionName;
 private String status="待审核";
 @Column(name="destination_date") private LocalDate destinationDate;
 @Column(name="audit_remark") private String auditRemark;
 @Column(name="created_at", updatable=false) private LocalDateTime createdAt;
 @PrePersist void onCreate(){ if(createdAt==null) createdAt=LocalDateTime.now(); }
 public Long getId(){return id;} public void setId(Long v){id=v;}
 public Long getStudentId(){return studentId;} public void setStudentId(Long v){studentId=v;}
 public String getDestinationType(){return destinationType;} public void setDestinationType(String v){destinationType=v;}
 public String getCompanyName(){return companyName;} public void setCompanyName(String v){companyName=v;}
 public String getIndustry(){return industry;} public void setIndustry(String v){industry=v;}
 public String getWorkRegion(){return workRegion;} public void setWorkRegion(String v){workRegion=v;}
 public String getPositionName(){return positionName;} public void setPositionName(String v){positionName=v;}
 public String getStatus(){return status;} public void setStatus(String v){status=v;}
 public LocalDate getDestinationDate(){return destinationDate;} public void setDestinationDate(LocalDate v){destinationDate=v;}
 public String getAuditRemark(){return auditRemark;} public void setAuditRemark(String v){auditRemark=v;}
 public LocalDateTime getCreatedAt(){return createdAt;} public void setCreatedAt(LocalDateTime v){createdAt=v;}
}
