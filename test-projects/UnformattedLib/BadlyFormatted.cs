namespace UnformattedLib;

public class BadlyFormatted
{
public string Name{get;set;}
    public int Age { get;    set; }
  
private string _status;

    public string GetStatus()
    {
return _status;
    }

public void SetStatus(string value){
_status=value;
}

        public int Calculate(int a,int b)
{
if(a>b)
{
return a+b;
}
            else
        {
return a-b;
        }
}

    public void Process( string input )
    {
        if( string.IsNullOrEmpty( input ) )
        {
            return;
        }
        
        var result=input.Trim().ToUpper();
        _status=result;
    }
}