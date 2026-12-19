package universe;

import static org.springframework.http.HttpStatus.*;

import jakarta.servlet.http.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.util.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/auth")
record Accounts(Members members, BCryptPasswordEncoder passwords) {
  record Credentials(
      @NotBlank @Email @Size(max = 180) String email,
      @NotBlank @Size(min = 10, max = 64) String password) {}

  static String env(String name) {
    return System.getenv().getOrDefault(name, "");
  }

  static void signIn(String login, HttpServletRequest request, HttpServletResponse response) {
    request.getSession().invalidate();
    var context = SecurityContextHolder.createEmptyContext();
    context.setAuthentication(
        UsernamePasswordAuthenticationToken.authenticated(login, null, List.of()));
    SecurityContextHolder.setContext(context);
    new HttpSessionSecurityContextRepository().saveContext(context, request, response);
  }

  @GetMapping("/me")
  Map<String, Object> me(Principal p, HttpSession session, CsrfToken csrf) {
    var m =
        p == null
            ? new Member()
            : members
                .findById(p.getName())
                .orElseThrow(() -> new ResponseStatusException(UNAUTHORIZED));
    return Map.of(
        "user",
        Objects.toString(m.email, Objects.toString(m.login, "")),
        "name",
        Objects.toString(m.displayName, ""),
        "connected",
        session.getAttribute("token") != null,
        "github",
        !env("GITHUB_CLIENT_ID").isBlank() && !env("GITHUB_CLIENT_SECRET").isBlank(),
        "slug",
        env("GITHUB_APP_SLUG"),
        "csrf",
        csrf.getToken());
  }

  @PostMapping({"/register", "/login"})
  void login(@RequestBody @Valid Credentials c, HttpServletRequest req, HttpServletResponse res) {
    String email = c.email().toLowerCase(Locale.ROOT);
    String login = UUID.randomUUID().toString();
    if (c.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
      throw new ResponseStatusException(BAD_REQUEST, "Password exceeds 72 bytes");
    if (req.getRequestURI().endsWith("/register")) {
      var m = new Member();
      m.login = login;
      m.digest = passwords.encode(c.password());
      m.email = email;
      m.displayName = email.split("@")[0];
      if (members.findByEmail(email).isPresent())
        throw new ResponseStatusException(CONFLICT, "Account already exists");
      insert(m);
    } else {
      var found = members.findByEmail(email);
      if (found
          .filter(m -> m.digest != null && passwords.matches(c.password(), m.digest))
          .isEmpty())
        throw new ResponseStatusException(UNAUTHORIZED, "Incorrect email or password");
      login = found.orElseThrow().login;
    }
    signIn(login, req, res);
  }

  private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(Accounts.class);

  void insert(Member m) {
    members.create(m.login, m.digest, m.displayName, m.email);
  }

  @PatchMapping("/me")
  void update(Principal p, @RequestBody Map<String, String> input) {
    if (p == null) throw new ResponseStatusException(UNAUTHORIZED);
    var m = members.findById(p.getName()).orElseThrow();
    m.displayName = input.getOrDefault("name", "").strip();
    if (m.displayName.isEmpty() || m.displayName.length() > 60)
      throw new ResponseStatusException(BAD_REQUEST, "Enter a display name");
    members.save(m);
  }

  @DeleteMapping("/me")
  void delete(Principal p, HttpSession session) {
    if (p == null) throw new ResponseStatusException(UNAUTHORIZED);
    members.deleteById(p.getName());
    session.invalidate();
    log.info("Account removed");
  }

  @PostMapping("/logout")
  void logout(HttpSession session) {
    session.invalidate();
  }
}
