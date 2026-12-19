package universe;

import jakarta.persistence.*;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

@Entity
@Table(name = "member_account")
class Member {
  @Id String login;
  String digest, github, displayName, email;
}

interface Members extends JpaRepository<Member, String> {
  @org.springframework.transaction.annotation.Transactional
  @org.springframework.data.jpa.repository.Modifying
  @org.springframework.data.jpa.repository.Query(
      value = "insert into member_account(login,digest,display_name,email) values (?1,?2,?3,?4)",
      nativeQuery = true)
  void create(String login, String digest, String name, String email);

  Optional<Member> findByEmail(String email);

  Optional<Member> findByGithub(String github);
}

@Entity
class Project {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  UUID id;

  String owner, repo, status;

  @Column(columnDefinition = "text")
  String report;

  @Column(columnDefinition = "text")
  String publication;

  @Column(columnDefinition = "text")
  String tour;
}

interface Projects extends JpaRepository<Project, UUID> {
  List<Project> findByRepo(String repo);

  List<Project> findByStatus(String status);

  List<Project> findByOwnerOrderByRepo(String owner);

  Optional<Project> findByIdAndOwner(UUID id, String owner);
}

@Entity
class Snapshot {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  UUID id;

  UUID projectId;
  String revision;
  long created;

  @Column(columnDefinition = "text")
  String report;
}

interface Snapshots extends JpaRepository<Snapshot, UUID> {
  List<Snapshot> findTop10ByProjectIdOrderByCreatedDesc(UUID id);
}

@Entity
class Exchange {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  UUID id;

  UUID projectId;
  long created;

  @Column(columnDefinition = "text")
  String question;

  @Column(columnDefinition = "text")
  String answer;
}

interface Exchanges extends JpaRepository<Exchange, UUID> {
  List<Exchange> findTop30ByProjectIdOrderByCreatedDesc(UUID id);
}
