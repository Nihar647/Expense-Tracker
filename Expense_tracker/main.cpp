#include <iostream>
using namespace std;

void displayWelcome();
void displayMenu();

int main(){
    int chc;
    displayWelcome();


    do {
        cout << "\n---Menu---" << endl;
        cout << "1.Register \n2.Login \n3.Forgot Password \n4.Exit" << endl ; 
        cout << "Enter your choice : ";
        cin >> chc;

        switch(chc){
            case 1: cout << "Feature under development" << endl;
                    break;

            case 2: cout << "Feature under development" << endl;
                    break;
        
            case 3: cout << "Feature under development" << endl;
                    break;g
        
            case 4: cout << "Program exited, Thanks for using expense traccker" << endl;
                    break;

            default : cout << "Invalid choice! Try again \n";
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