Set WshShell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
ScriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
WshShell.CurrentDirectory = ScriptDir

' Run electron silently in background (0 = SW_HIDE)
ElectronExe = ScriptDir & "\node_modules\electron\dist\electron.exe"
If fso.FileExists(ElectronExe) Then
    WshShell.Run """" & ElectronExe & """ .", 0, False
Else
    WshShell.Run "cmd /c npm start", 0, False
End If
