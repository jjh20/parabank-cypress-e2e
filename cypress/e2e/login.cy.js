import loginPage from "../support/page_objects/loginPage";

describe("Test e2e parabank", () => {

    it("PB001 - Iniciar sesión con un usuario registrado", () => {
        cy.fixture("loginUser").then((data) => {
            cy.visit("https://parabank.parasoft.com/parabank/index.htm?ConnType=JDBC");

            // Ingresamos credenciales
            loginPage.login(data.userLogin.username, data.userLogin.password)

            // Verificamos login exitoso
            cy.url().should("include", "overview")
        })
    })

    it("PB002 - Intentar ingresar con un usuario no registrado", () => {
        cy.fixture("loginUser").then((data) => {
            cy.visit("https://parabank.parasoft.com/parabank/index.htm?ConnType=JDBC");

            //ingreso de credenciales
            loginPage.login(data.userNotRegister.username, data.userNotRegister.password)

            //verificamos que no haya iniciado seccion
            cy.url().should("not.include", "overview")
        })
    })

    it("PB003 - Validar que el campo username es obligatorio", () => {
        cy.visit("https://parabank.parasoft.com/parabank/index.htm?ConnType=JDBC");

        // Dejamos username vacío y completamos password
        loginPage.passwordInput().type("Roberto1010")
        loginPage.loginButton().click()

        // Verificamos mensaje de error
        cy.get(".error").should("contain", "Please enter a username and password.")
    })

    it("PB004 - Validar que el campo password es obligatorio", () => {
        cy.visit("https://parabank.parasoft.com/parabank/index.htm?ConnType=JDBC");

        // Completamos username y dejamos password vacío
        loginPage.usernameInput().type("rc02")
        loginPage.loginButton().click()

        // Verificamos mensaje de error
        cy.get(".error").should("contain", "Please enter a username and password.")
    })

    it("PB005 - Validar que niega acceso con ambos campos vacíos", () => {
        cy.visit("https://parabank.parasoft.com/parabank/index.htm?ConnType=JDBC");

        // Dejamos ambos campos vacíos
        loginPage.loginButton().click()

        // Verificamos mensaje de error
        cy.get(".error").should("contain", "Please enter a username and password.")
    })

    it("PB006 - Validar que el sistema niegue el acceso con contraseña incorrecta", () => {
        cy.fixture("loginUser").then((data) => {
            cy.visit("https://parabank.parasoft.com/parabank/index.htm?ConnType=JDBC");

            // Ingresamos credenciales con contraseña incorrecta
            loginPage.usernameInput().type(data.userLogin.username)
            loginPage.passwordInput().type("Cuco2020")
            loginPage.loginButton().click()

            // Verificamos que el sistema no permite el acceso
            cy.url().should("not.include", "overview")
        })
    })

    it("PB007 - Validar que el usuario autenticado pueda cerrar sesión correctamente", () => {
        cy.fixture("loginUser").then((data) => {
            cy.visit("https://parabank.parasoft.com/parabank/index.htm?ConnType=JDBC");

            // Iniciamos sesión
            loginPage.login(data.userLogin.username, data.userLogin.password)
            cy.url().should("include", "overview")

            // Cerramos sesión
            cy.contains("Log Out").click()

            // Verificamos que redirige al login
            cy.url().should("include", "index")
        })
    })

    it("PB008 - Validar que la sesión se mantenga activa durante la navegación", () => {
        cy.fixture("loginUser").then((data) => {
            cy.visit("https://parabank.parasoft.com/parabank/index.htm?ConnType=JDBC");

            // Iniciamos sesión
            loginPage.login(data.userLogin.username, data.userLogin.password)
            cy.url().should("include", "overview")

            // Navegamos por el sistema
            cy.contains("Accounts Overview").click()
            cy.url().should("include", "overview")

            cy.contains("Transfer Funds").click()
            cy.url().should("include", "transfer")

            cy.contains("Bill Pay").click()
            cy.url().should("include", "billpay")

            // Verificamos que la sesión sigue activa
            cy.contains("Log Out").should("be.visible")
        })
    })

    it("PB009 - Validar que el sistema no permita acceder a áreas privadas sin autenticación", () => {
    //Visitamos con la opción para que no falle por el error 500 del servidor
    cy.visit("https://parabank.parasoft.com/parabank/overview.htm", { failOnStatusCode: false });

    //Validamos que NO se muestra el contenido privado 
    cy.get('body').should('not.contain', 'Account Services'); 
    
    
    cy.get('h1').should('contain', 'Error');
});
})