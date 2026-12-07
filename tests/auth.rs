use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_can_view_login_and_register_pages(app: Application) {
    app.get("/login")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Auth/Login");

    app.get("/register")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Auth/Register");
}

#[laravel::test]
async fn users_can_register_and_access_the_task_dashboard(app: Application) -> laravel::Result<()> {
    let response = app
        .post("/register")
        .form([
            ("name", "Fahmi"),
            ("email", "Fahmi@Example.com"),
            ("password", "secret1234"),
            ("password_confirmation", "secret1234"),
        ])
        .await;

    response.assert_redirect_to("/tasks").assert_authenticated();

    app.assert_database_has(
        "users",
        json!({
            "name": "Fahmi",
            "email": "fahmi@example.com",
        }),
    )
    .await;

    app.get("/tasks")
        .with_cookies_from(&response)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Tasks/Index")
        .equals("user.email", "fahmi@example.com");

    Ok(())
}

#[laravel::test]
async fn users_can_log_in_with_valid_credentials(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() { password: "password123" }).await?;

    let response = app
        .post("/login")
        .form([("email", user.email.as_str()), ("password", "password123")])
        .await;

    response.assert_redirect_to("/tasks").assert_authenticated_as(&user);

    Ok(())
}

#[laravel::test]
async fn users_cannot_log_in_with_invalid_password(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() { password: "password123" }).await?;

    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "wrong-pass")])
        .await
        .assert_invalid(&["email"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn authenticated_users_are_redirected_from_guest_pages(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/login").acting_as(&user).await.assert_redirect_to("/tasks");

    app.get("/register").acting_as(&user).await.assert_redirect_to("/tasks");

    Ok(())
}

#[laravel::test]
async fn authenticated_users_can_log_out(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/logout")
        .acting_as(&user)
        .await
        .assert_redirect_to("/login")
        .assert_guest();

    Ok(())
}
