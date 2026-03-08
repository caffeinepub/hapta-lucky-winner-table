import Array "mo:core/Array";



actor {
  type HaptaRow = {
    month : Text;
    hapta : Text;
    winner : Text;
    lagdi : Text;
  };

  let defaultMonths = [
    "APR-25",
    "MAY-25",
    "JUN-25",
    "JUL-25",
    "AUG-25",
    "SEP-25",
    "OCT-25",
    "NOV-25",
    "DEC-25",
    "JAN-26",
    "FEB-26",
    "MAR-26",
    "APR-26",
  ];

  func createDefaultRows() : [HaptaRow] {
    Array.tabulate<HaptaRow>(
      13,
      func(i) {
        {
          month = defaultMonths[i];
          hapta = "";
          winner = "";
          lagdi = "";
        };
      },
    );
  };

  var table : [HaptaRow] = createDefaultRows();

  public query ({ caller }) func getRows() : async [HaptaRow] {
    table;
  };

  public shared ({ caller }) func saveRows(newRows : [HaptaRow]) : async () {
    if (newRows.size() != 13) {
      return;
    };
    table := newRows;
  };

  public shared ({ caller }) func resetRows() : async () {
    table := createDefaultRows();
  };
};
