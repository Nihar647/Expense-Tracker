#include <iostream>
using namespace std;

const int MAX_USERS = 100;
int number_of_user = 0;

void displayWelcome();
void displayMenu();
void registerUser();
void loginUser();
void forgotPassword();

string username[MAX_USERS];
string password[MAX_USERS];
string confirmpass;
bool accountCreated = false;


int main(){
    int chc;
    displayWelcome();


    do {
        displayMenu();
        cout << "Enter your choice : ";
        cin >> chc;

        switch(chc){
            case 1: registerUser();
                    break;

            case 2: loginUser();
                    break;
        
            case 3: forgotPassword();
                    break;
        
            case 4: cout << "\nProgram exited, Thanks for using expense traccker" << endl;
                    break;

            default : cout << "\nInvalid choice! Try again \n";
        }
        cout << endl;
    }while(chc != 4);

    return 0;
}

void displayWelcome(){
    cout << "=======================" << endl;
    cout << "=== EXPENSE TRACKER ===" << endl;
    cout << "=======================" << endl;
    cout << "Welcome to expense tracker" << endl;

}

void displayMenu(){
    
        cout << "\n---Menu---"        << endl;
        cout << "1.Register"          << endl;
        cout << "2.Login "            << endl;
        cout << "3.Forgot Password "  << endl;
        cout << "4.Exit "             << endl; 

}

void registerUser(){
        cout << "\n======= Register User ========" << endl;
        cout << "Enter User Name : ";
        cin >> username[number_of_user];
        cout << "\nEnter password : ";
        cin >> password[number_of_user];
        cout << "\nConfirm password : ";
        cin >> confirmpass;
        if(confirmpass == password[number_of_user]) {
                cout << "User name : " << username[number_of_user] << endl;
                cout << "Registered successfully" << endl;
                accountCreated = true;
                number_of_user++;
        }else{
                cout << "Password mismatched. Registration failed" << endl;
        }
}


void loginUser(){
        cout << "\n======== Login User ==========" << endl;
        if(!accountCreated){
                cout << "No account found. Please register first" << endl;
                return;
        }
        string enteredUsername, enteredPassword;

        cout << "Enter username : ";
        cin >> enteredUsername;
        cout <<"\nEnter Password : ";
        cin >> enteredPassword;

        for(int i = 0; i <= number_of_user; i++){
                if(enteredUsername == username[i]){
                        if(enteredPassword == password[i]){
                                cout << "login successfull" << endl;
                                cout << "User : " << enteredUsername << endl;
                                return;
                        }
                }
        }
        cout << "No account found !" << endl;
}


void forgotPassword(){
        cout << "\n====== Forgot Password =======" << endl;
        cout << "Feature under progress" << endl;
}